    const express = require("express");
    const router = express.Router();
    const accountController = require("../../controllers/admin/account.controller");
    const auth = require("../../middleware/auth.middleware");
    // Các API cho phần tài khoản cá nhân
    router.get("/me", auth,accountController.getMe);
    router.put("/profile", accountController.updateProfile);
    router.put("/change-password", accountController.changePassword);
    router.put("/shop-settings", accountController.updateShopSettings);

    module.exports = router;