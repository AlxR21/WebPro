import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js";
import { user } from "../models/user.models.js"
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js"

const generateAccessAndRefreshToken = async (userId) => {
    try{
        const user = await User.findById(userId)
        //here, we are supposed to check for a failsafe on whether or not user is created
        if(!user){
            throw new ApiError(401, "User not created.")
        }
        
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
    
        user.refreshToken = refreshToken
    
        await user.save({validateBeforeSave: false})
        return {accessToken, refreshToken}}
    catch(error){
        throw new ApiError(500, "Something went wrong with generating access and refresh token.")
    }
}

const registerUser = asyncHandler(async (req, res)=>{
    const {fullname, email, username, password} = req.body

    //validation can be done using third party services suc as ZOD; however not discussed here
    if (
        [fullname, username, email, password].some((field)=>field?.trim()==="")
    ) {
        throw new ApiError(400, "All fields are required.");    
    }

    const existedUser = await user.findOne({
        $or: [{username}, {email}]
    })

        if(existedUser){
            throw new ApiError(400, "User with email or Username already exists.");
            
        }

        console.warn(req.files)
        const avatarLocalPath = req.files?.avatar?.[0]?.path
        const coverLocalPath = req.files?.coverImage?.[0]?.path

        if(!avatarLocalPath){
            throw new ApiError(400, "Avatar image missing");
        }

    //     const avatar = await uploadOnCloudinary(avatarLocalPath)
    //     let coverImage = ""
    //     if (coverLocalPath) {
    //     coverImage = await uploadOnCloudinary(coverLocalPath)
    // }

    let avatar;
    try {
        avatar = await uploadOnCloudinary(avatarLocalPath)
        console.log("Uploaded Avatar", avatar);
        
    } catch (error) {
        console.log("Error uploading avatar", error);
        throw new ApiError(500, "Failed to upload avatar.")
        
    }
    let coverImage;
    try {
        coverImage = await uploadOnCloudinary(coverLocalPath)
        console.log("Uploaded coverImage", coverImage);
        
    } catch (error) {
        console.log("Error uploading coverImage", error);
        throw new ApiError(500, "Failed to upload coverImage.")
        
    }
    try {
        const user = await user.create({
            fullname,
            avatar: avatar.url,
            coverImage: coverImage?.url || "",
            email,
            password,
            username: username.toLowerCase()
        })
    
        const createdUser = await user
        ser.findById(user._id).select(
            "-password -refreshToken"
        )
    
        if(!createdUser){
            throw new ApiError(500, "Something went wrong while registering a user")
        }
    
        return res
        .status(201)
        .json(new ApiResponse(201, createdUser, "User registered successfully."))
    } catch (error) {
        console.log("User creation failed.");
        
        if(avatar){
            await deleteFromCloudinary(avatar.public_id)
        }
        if(coverImage){
            await deleteFromCloudinary(coverImage.public_id)
        }

        throw new ApiError(500, "Something went wrong while registering a user and images were deleted.")
    }
    }
)



const loginUser = asyncHandler(async (req, res)=>{
    //getting data from body
    const {email, username, password} = req.body

    //validation, here just being done for the email part however could be and often is done for the username & password too.


    if(!email){
        throw new ApiError(400, "Email is mandatory")
    }

    const user = await user.findOne({
        $or: [{username}, {email}]
    })

    if(!user){
        throw new ApiError(404, "Couldn't find any user.")
    }

    //validate password
    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid){
        throw new ApiError(401, "Invalid Password.")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await user.findById(user._id)
    .select("-password -refreshToken")

    if(!loggedInUser){
        throw new ApiError(401, "User not logged in")
    }

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", 

    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(new ApiResponse(200, loggedInUser, "User logged in Successfully."))
})


const refreshAccessToken = asyncHandler((req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if(!incomingRefreshToken){
        throw new ApiError(401, "Refresh Token is Required")
    }
});

export {
    registerUser,
    loginUser
}