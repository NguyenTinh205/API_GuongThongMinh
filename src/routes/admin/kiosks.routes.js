const express = require("express");
const router = express.Router();
const kiosksController = require("../../controllers/admin/kiosks.controller");

router.get("/", kiosksController.getKiosks);
router.put("/:id", kiosksController.updateKiosk);

// --- ĐIỀU 1: Endpoint cho Kiosk "điểm danh" ---
router.patch("/:id/heartbeat", kiosksController.heartbeat);

module.exports = router;    