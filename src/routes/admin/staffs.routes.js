const express = require("express");
const controller = require("../../controllers/admin/staffs.controller");
const auth = require("../../middleware/auth.middleware");
const router = express.Router();
//router.use(auth);
router.get("/",controller.getStaffs);

router.post("/", controller.createStaff);

router.put("/:id", controller.updateStaff);

router.delete("/:id", controller.deleteStaff);

router.patch("/:id/lock", controller.lockStaff);

router.patch("/:id/reset-password", controller.resetPassword);

module.exports = router;