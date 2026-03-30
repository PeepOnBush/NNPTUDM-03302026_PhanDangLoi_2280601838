var express = require("express");
var router = express.Router();
let { checkLogin } = require('../utils/authHandler.js');
let messageController = require('../controllers/messages');
const mongoose = require("mongoose");

// GET / - Lấy tin nhắn cuối cùng với mỗi user
router.get("/", checkLogin, async function (req, res, next) {
    try {
        console.log("userId from token:", req.userId);
        
        if (!req.userId) {
            return res.status(400).send({ message: "User ID not found in token" });
        }
        
        let messages = await messageController.GetLastMessageWithEachUser(req.userId);
        res.send(messages);
    } catch (err) {
        console.error("Error in GET /messages:", err);
        res.status(400).send({ message: err.message });
    }
});

// GET /:userID - Lấy toàn bộ tin nhắn giữa user hiện tại và userID
router.get("/:userID", checkLogin, async function (req, res, next) {
    try {
        let currentUserId = req.userId;
        let targetUserId = req.params.userID;
        
        let messages = await messageController.GetMessagesBetweenUsers(
            currentUserId,
            targetUserId
        );
        res.send(messages);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});

// POST / - Gửi tin nhắn mới
router.post("/", checkLogin, async function (req, res, next) {
    try {
        let from = req.userId;
        let { to, type, text } = req.body;

        if (!to || !type || !text) {
            return res.status(400).send({ 
                message: "Missing required fields: to, type, text" 
            });
        }

        if (!['file', 'text'].includes(type)) {
            return res.status(400).send({ 
                message: "Type must be 'file' or 'text'" 
            });
        }

        let messageContent = {
            type: type,
            text: text
        };

        let newMessage = await messageController.CreateMessage(
            from,
            to,
            messageContent
        );

        res.send(newMessage);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});

module.exports = router;
