import {describe,it,expect} from 'vitest';
import request from 'supertest';
import {app} from './index.js';
describe('Routewise API validation and availability',()=>{
 it('serves a health check',async()=>{const r=await request(app).get('/api/health');expect(r.status).toBe(200);expect(r.body.status).toBe('ok')});
 it('rejects weak signup credentials before database access',async()=>{const r=await request(app).post('/api/auth/register').send({name:'A',email:'bad-email',password:'123'});expect(r.status).toBe(400);expect(r.body.error).toBeTruthy()});
 it('requires all search fields',async()=>{const r=await request(app).get('/api/schedules?source=Bengaluru');expect(r.status).toBe(400);expect(r.body.error).toMatch(/source/i)});
 it('requires authentication to view bookings',async()=>{const r=await request(app).get('/api/bookings');expect(r.status).toBe(401)});
 it('requires authentication to create a seat hold',async()=>{const r=await request(app).post('/api/bookings').send({});expect(r.status).toBe(401)});
});
