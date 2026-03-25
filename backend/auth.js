import { supabase} from "./server.js";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
dotenv.config();
const JWTSECRET = process.env.JWTSECRET;

export const registerUser = async (req, res)=>{
    try{
        const {email, password, org_name} = req.body;
        
        if(!email || !password || !org_name){
            return res.status(400).json({error: 'Email, password and organization name are required'});
        }

        console.log(email, password, org_name);
        const {data: existingUser} = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
        if(existingUser){
            return res.status(400).json({error: 'User already exists'});
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const {data: newUser, error} = await supabase
        .from('users')
        .insert({email, password: hashedPassword, org_name})
        .select()
        .single();

        if (error) throw error;
        
        const token = jwt.sign({email: newUser.email, id:newUser.id}, JWTSECRET);
        return res.status(200).json({token, message: 'User registered successfully'});
    
    } catch(error){
        console.log(error);
        return res.status(500).json({message: 'Internal Sever Error'});
    }
}

export const loginUser = async (req, res)=>{
    try{
        const {email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({error: 'Email and password are required'});
        }
        const {data: user} = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
        if(!user){
            return res.status(400).json({error: 'Invalid email or password'});
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(400).json({error: 'Invalid email or password'});
        }
        const token = jwt.sign({email: user.email, id: user.id}, JWTSECRET);
        return res.status(200).json({token, message: 'Login successful'});
    } catch(error){
        console.log(error);
        return res.status(500).json({message: 'Internal Sever Error'});
    }
}
