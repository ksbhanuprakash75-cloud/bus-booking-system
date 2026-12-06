import type { Request,Response,NextFunction } from 'express';
import jwt from 'jsonwebtoken';
const secret=process.env.JWT_SECRET||'development-only-secret-change-me';
export function signToken(user:{id:string;role:string}){return jwt.sign(user,secret,{expiresIn:'7d'});}
export interface AuthedRequest extends Request { user?:{id:string;role:string} }
export function auth(req:AuthedRequest,res:Response,next:NextFunction){const token=req.headers.authorization?.replace(/^Bearer\s+/i,'');if(!token)return res.status(401).json({error:'Sign in to continue'});try{req.user=jwt.verify(token,secret) as {id:string;role:string};next();}catch{return res.status(401).json({error:'Session expired. Please sign in again.'});}}
export function admin(req:AuthedRequest,res:Response,next:NextFunction){if(req.user?.role!=='ADMIN')return res.status(403).json({error:'Admin access required'});next();}
