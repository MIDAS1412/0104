// Script tạo dữ liệu test cho message
let mongoose = require('mongoose');
let userModel = require('./schemas/users');
let messageModel = require('./schemas/messages');

async function main() {
    await mongoose.connect('mongodb://localhost:27017/NNPTUD-C4');
    console.log('Connected to MongoDB');

    // Lấy danh sách users hiện có
    let users = await userModel.find({}).select('username _id');
    console.log('Users:', users.map(u => ({ id: u._id.toString(), username: u.username })));

    if (users.length < 2) {
        console.log('Can khong du 2 user, dang tao...');
        // Tìm role
        let roleModel = require('./schemas/roles');
        let role = await roleModel.findOne({});
        if (!role) {
            role = new roleModel({ name: 'user' });
            await role.save();
        }
        // Tạo 2 users
        let user1 = new userModel({
            username: 'testuser1',
            password: '123456',
            email: 'testuser1@test.com',
            role: role._id
        });
        await user1.save();
        let user2 = new userModel({
            username: 'testuser2',
            password: '123456',
            email: 'testuser2@test.com',
            role: role._id
        });
        await user2.save();
        users = [user1, user2];
        console.log('Da tao 2 users');
    }

    // Tạo vài messages test
    let userA = users[0];
    let userB = users[1];

    await messageModel.deleteMany({}); // Clear old messages

    let msg1 = new messageModel({
        from: userA._id,
        to: userB._id,
        messageContent: { type: 'text', text: 'Xin chao ban!' }
    });
    await msg1.save();

    let msg2 = new messageModel({
        from: userB._id,
        to: userA._id,
        messageContent: { type: 'text', text: 'Chao ban, ban khoe khong?' }
    });
    await msg2.save();

    let msg3 = new messageModel({
        from: userA._id,
        to: userB._id,
        messageContent: { type: 'file', text: 'uploads/test-image.png' }
    });
    await msg3.save();

    console.log('Da tao 3 messages');
    console.log('UserA ID:', userA._id.toString());
    console.log('UserB ID:', userB._id.toString());

    await mongoose.disconnect();
    console.log('Done!');
}

main().catch(console.error);
