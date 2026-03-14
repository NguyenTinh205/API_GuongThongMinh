const express = require("express");
const router = express.Router();
const controller = require("../../controllers/admin/kiosks.controller");

router.get("/", controller.getKiosks);

module.exports = router;