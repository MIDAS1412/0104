let express = require('express');
let router = express.Router()
const { CheckLogin } = require('../utils/authHandler');
let messageController = require('../controllers/messages')
let { uploadImage } = require('../utils/uploadHandler')
let mongoose = require('mongoose')

// GET "/" - Lấy message cuối cùng của mỗi cuộc hội thoại mà user hiện tại tham gia
router.get('/', CheckLogin, async function (req, res, next) {
    try {
        let userId = new mongoose.Types.ObjectId(req.user._id);
        let messages = await messageController.GetLastMessages(userId);
        res.send(messages);
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
})

// GET "/:userID" - Lấy toàn bộ message giữa user hiện tại và userID
router.get('/:userID', CheckLogin, async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let targetUserId = req.params.userID;
        let messages = await messageController.GetMessagesBetweenUsers(currentUserId, targetUserId);
        res.send(messages);
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
})

// POST "/" - Gửi message (hỗ trợ text hoặc file)
// Nếu có file -> type = "file", text = path file
// Nếu không có file -> type = "text", text = nội dung text
router.post('/', CheckLogin, uploadImage.single('file'), async function (req, res, next) {
    try {
        let from = req.user._id;
        let to = req.body.to;

        if (!to) {
            res.status(400).send({
                message: "to khong duoc de trong"
            })
            return;
        }

        let type, text;

        if (req.file) {
            // Nếu có file thì type là file, text là path dẫn đến file
            type = "file";
            text = req.file.path;
        } else {
            // Nếu không có file thì type là text, text là nội dung gửi
            type = "text";
            text = req.body.text;
        }

        if (!text) {
            res.status(400).send({
                message: "noi dung tin nhan khong duoc de trong"
            })
            return;
        }

        let newMessage = await messageController.CreateMessage(from, to, type, text);
        await newMessage.populate('from', 'username fullName avatarUrl');
        await newMessage.populate('to', 'username fullName avatarUrl');
        res.send(newMessage);
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
})

module.exports = router
