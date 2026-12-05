import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../../app.js';
import User from '../../src/models/schemas/users.js';
import Role from '../../src/models/schemas/roles.js';

export async function getAdminAgent() {
    let adminRole = await Role.findOne({ name: 'admin' });
    if (!adminRole) {
        adminRole = await Role.create({ name: 'admin' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('password123', salt);

    await User.create({
        displayName: 'Admin Test',
        username: 'admintest',
        email: 'admin@test.com',
        passwordHash: hashed,
        role: adminRole._id 
    });

    const agent = request.agent(app);
    await agent.post('/login')
        .type('form')
        .send({ email: 'admin@test.com', password: 'password123' });

    return agent;
}

export async function getCustomerAgent() {
    let customerRole = await Role.findOne({ name: 'customer' });
    if (!customerRole) {
        customerRole = await Role.create({ name: 'customer' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('password123', salt);

    await User.create({
        displayName: 'Customer Test',
        username: 'customertest',
        email: 'customer@test.com',
        passwordHash: hashed,
        role: customerRole._id
    });

    const agent = request.agent(app);
    await agent.post('/login')
        .type('form')
        .send({ email: 'customer@test.com', password: 'password123' });

    return agent;
}