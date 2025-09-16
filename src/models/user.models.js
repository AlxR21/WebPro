/*It's a good technique to use Moon Modeler, however not being able to purchase it's a good idea to list all the objects here so to reduce the transition time wasted in copying the data fields
e.g:id string pk
    username string
*/
import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'
//mongoose takes care of the primary key situation by itself & then just uses the multitude of the features available to it, it also converts the name to all lowercase and then pluralises it "User"-> "users"
const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    fullname:{
        type: String,
        required: true,
        trim: true,
        index: true
    },
    avatar: {
        type: String,//cloudinary
        required: true
    },
    coverImage: {
        type: String,//cloudinary
    },
    watchHistoty:[
        {
            type: Schema.Types.ObjectId,
            ref: "Video"
        }
    ],
    password:{
        type: String,
        required: [true, "Password is required."]
    },
    refreshToken: {
        type: String
    }
},
{timestamps: true}
)
/*The code above works by calling mongoose to use the .model function to create a database model in the mongodb database to create a model with the name user that would be based on the schema named userSchema */

userSchema.pre("save", async function(next){
    if(!this.isModified("password")) return next()
    this.password = bcrypt.hash(this.password, 10)
    next()
})

userSchema.methods.isPasswordCorrect = async function(password){
    await bcrypt.compare(password, this.password)
}

userSchema.methods.generateAccessToken = function(){
    //short lived access token
    return jwt.sign(
        { 
            _id: this._id,
            email: this.email,
            username: this.username
        },
         process.env.ACCESS_TOKEN_SECRET,
         {expiresIn: process.env.ACCESS_TOKEN_EXPIRY}
        );
}

userSchema.methods.generateRefreshToken = function(){
    //short lived access token
    return jwt.sign(
        { 
            _id: this._id,
        },
         process.env.REFRESH_TOKEN_SECRET,
         {expiresIn: process.env.REFRESH_TOKEN_EXPIRY}
        );
}

export const user = mongoose.model("User", userSchema);
