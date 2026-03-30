let messageModel = require('../schemas/messages');

module.exports = {
    // Lấy toàn bộ tin nhắn giữa 2 user
    GetMessagesBetweenUsers: async function (currentUserId, targetUserId) {
        return await messageModel.find({
            $or: [
                { from: currentUserId, to: targetUserId },
                { from: targetUserId, to: currentUserId }
            ],
            isDeleted: false
        })
        .populate('from', 'username fullName avatarUrl')
        .populate('to', 'username fullName avatarUrl')
        .sort({ createdAt: 1 });
    },

    // Tạo tin nhắn mới
    CreateMessage: async function (from, to, messageContent) {
        let newMessage = new messageModel({
            from: from,
            to: to,
            messageContent: messageContent
        });
        await newMessage.save();
        return await messageModel.findById(newMessage._id)
            .populate('from', 'username fullName avatarUrl')
            .populate('to', 'username fullName avatarUrl');
    },

    // Lấy tin nhắn cuối cùng với mỗi user
    GetLastMessageWithEachUser: async function (currentUserId) {
        const mongoose = require('mongoose');
        const userObjectId = new mongoose.Types.ObjectId(currentUserId);
        
        const messages = await messageModel.aggregate([
            {
                $match: {
                    $or: [
                        { from: userObjectId },
                        { to: userObjectId }
                    ],
                    isDeleted: false
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $addFields: {
                    otherUser: {
                        $cond: {
                            if: { $eq: ['$from', userObjectId] },
                            then: '$to',
                            else: '$from'
                        }
                    }
                }
            },
            {
                $group: {
                    _id: '$otherUser',
                    lastMessage: { $first: '$$ROOT' }
                }
            },
            {
                $replaceRoot: { newRoot: '$lastMessage' }
            },
            {
                $sort: { createdAt: -1 }
            }
        ]);

        return await messageModel.populate(messages, [
            { path: 'from', select: 'username fullName avatarUrl' },
            { path: 'to', select: 'username fullName avatarUrl' }
        ]);
    }
};
