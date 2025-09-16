import mongoose, { Schema } from "mongoose";

const subscriptionSchema = new Schema(
    {
        
        subscriber:{//One who IS SUBSCRBING
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        channel: {//One who is BEING SUBSCRIBED
            type: Schema.Types.ObjectId,
            ref: "User"
        }
    },
    {timestamps: true}
)

export const Subscription = mongoose.model("Subscription", subscriptionSchema);