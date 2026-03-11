require("dotenv").config();

const path = require("node:path");
const express = require("express");
const {
  addField,
  createRecord,
  deleteRecord,
  getAllRecords,
  getColumns,
  getCustomColumns,
  getRecordByUuid,
  initializeDatabase,
  renameField,
  updateRecord,
} = require("./db");
const { isStructuredUuid } = require("./id");

const app = express();
const port = Number(process.env.PORT || 3000);

initializeDatabase();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "public")));

function redirectWithMessage(res, targetPath, type, message) {
  const params = new URLSearchParams({ type, message });
  res.redirect(`${targetPath}?${params.toString()}`);
}

function requireValidUuid(req, res, next) {
  const { uuid } = req.params;
  if (!isStructuredUuid(uuid)) {
    return redirectWithMessage(res, "/", "error", "Invalid UUID format.");
  }
  next();
}

app.get("/", (req, res) => {
  const { type, message } = req.query;
  const columns = getColumns();
  const customColumns = getCustomColumns();
  const records = getAllRecords();

  res.render("index", {
    columns,
    customColumns,
    message: message || null,
    messageType: type || "success",
    records,
  });
});

app.post("/fields/add", (req, res) => {
  try {
    addField(req.body.fieldName, req.body.fieldType);
    return redirectWithMessage(res, "/", "success", "Field added successfully.");
  } catch (error) {
    return redirectWithMessage(res, "/", "error", error.message);
  }
});

app.post("/fields/rename", (req, res) => {
  try {
    renameField(req.body.oldName, req.body.newName);
    return redirectWithMessage(res, "/", "success", "Field renamed successfully.");
  } catch (error) {
    return redirectWithMessage(res, "/", "error", error.message);
  }
});

app.post("/records/create", (req, res) => {
  try {
    const uuid = createRecord(req.body);
    return redirectWithMessage(res, "/", "success", `Record created with UUID: ${uuid}`);
  } catch (error) {
    return redirectWithMessage(res, "/", "error", `Could not create record: ${error.message}`);
  }
});

app.get("/records/:uuid/edit", requireValidUuid, (req, res) => {
  const { type, message } = req.query;
  const record = getRecordByUuid(req.params.uuid);
  if (!record) {
    return redirectWithMessage(res, "/", "error", "Record not found.");
  }

  res.render("edit", {
    customColumns: getCustomColumns(),
    message: message || null,
    messageType: type || "success",
    record,
  });
});

app.post("/records/:uuid/update", requireValidUuid, (req, res) => {
  try {
    const result = updateRecord(req.params.uuid, req.body);
    if (result.changes === 0) {
      return redirectWithMessage(res, "/", "error", "Record not found.");
    }
    return redirectWithMessage(res, `/records/${req.params.uuid}/edit`, "success", "Record updated.");
  } catch (error) {
    return redirectWithMessage(
      res,
      `/records/${req.params.uuid}/edit`,
      "error",
      `Update failed: ${error.message}`,
    );
  }
});

app.post("/records/:uuid/delete", requireValidUuid, (req, res) => {
  try {
    const result = deleteRecord(req.params.uuid);
    if (result.changes === 0) {
      return redirectWithMessage(res, "/", "error", "Record not found.");
    }
    return redirectWithMessage(res, "/", "success", "Record deleted.");
  } catch (error) {
    return redirectWithMessage(res, "/", "error", `Delete failed: ${error.message}`);
  }
});

app.use((_, res) => {
  res.status(404).send("Not found.");
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Customer database app listening on http://localhost:${port}`);
});
