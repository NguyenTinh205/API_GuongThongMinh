const express = require("express");
const router = express.Router();

const usersController = require("../../controllers/admin/users.controller");

router.get("/", usersController.getUsers);
router.get("/:id", usersController.getUserById);
router.post("/", usersController.createUser);
router.put("/:id", usersController.updateUser);
router.delete("/:id", usersController.deleteUser);
console.log(usersController);
module.exports = router;