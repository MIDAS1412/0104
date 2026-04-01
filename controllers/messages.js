let messageModel = require('../schemas/messages')

module.exports = {
    // Tạo message mới
    CreateMessage: async function (from, to, type, text) {
        let newMessage = new messageModel({
            from: from,
            to: to,
            messageContent: {
                type: type,
                text: text
            }
        });
        await newMessage.save();
        return newMessage;
    },
    // Lấy toàn bộ message giữa 2 user
    GetMessagesBetweenUsers: async function (userA, userB) {
        return await messageModel.find({
            $or: [
                { from: userA, to: userB },
                { from: userB, to: userA }
            ]
        }).sort({ createdAt: 1 }).populate('from', 'username fullName avatarUrl').populate('to', 'username fullName avatarUrl');
    },
    // Lấy message cuối cùng của mỗi cuộc hội thoại mà user tham gia
    GetLastMessages: async function (userId) {
        return await messageModel.aggregate([
            {
                $match: {
                    $or: [
                        { from: userId },
                        { to: userId }
                    ]
                }
            },
            {
                // Tạo conversationId để nhóm các message giữa 2 user
                $addFields: {
                    conversationWith: {
                        $cond: {
                            if: { $eq: ["$from", userId] },
                            then: "$to",
                            else: "$from"
                        }
                    }
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                // Nhóm theo user đối thoại, lấy message mới nhất
                $group: {
                    _id: "$conversationWith",
                    lastMessage: { $first: "$$ROOT" }
                }
            },
            {
                $replaceRoot: { newRoot: "$lastMessage" }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "from",
                    foreignField: "_id",
                    as: "from"
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "to",
                    foreignField: "_id",
                    as: "to"
                }
            },
            {
                $unwind: "$from"
            },
            {
                $unwind: "$to"
            },
            {
                $project: {
                    "from.password": 0,
                    "to.password": 0,
                    "conversationWith": 0
                }
            }
        ]);
    }
}
