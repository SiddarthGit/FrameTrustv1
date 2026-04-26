import fs from "fs";
import imagekit from "../configs/imageKit.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
// import checkDeepfake from "../configs/sightengine.js";
import callDetectionModel from "../configs/customDetector.js";

// Add Post
export const addPost = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { content, post_type } = req.body;
        const images = req.files

        let image_urls = []
        let original_urls = []  // used only for deepfake detection, not stored

        if(images.length){
            const uploaded = await Promise.all(
                images.map(async (image) => {
                    const fileBuffer = fs.readFileSync(image.path)
                    const response = await imagekit.upload({
                        file: fileBuffer,
                        fileName: image.originalname,
                        folder: "posts",
                    });
                    const displayUrl = imagekit.url({
                        path: response.filePath,
                        transformation: [
                            { quality: "auto" },
                            { format: "webp" },
                            { width: "1280" },
                        ],
                    })
                    return { displayUrl, originalUrl: response.url }
                })
            )
            image_urls = uploaded.map(u => u.displayUrl)
            original_urls = uploaded.map(u => u.originalUrl)
        }

        // Initialise results as null — the detection model fills them in asynchronously
        const image_deepfake_results = original_urls.map(() => null);

        const post = await Post.create({
            user: userId,
            content,
            image_urls,
            image_deepfake_results,
            post_type,
        });

        res.json({ success: true, message: "Post created successfully" });

        // Fire-and-forget: call our ML model for each image.
        // The model writes results back to MongoDB directly (post_id + image_index).
        if (original_urls.length > 0) {
            console.log(`[CustomDetector] Queuing detection for ${original_urls.length} image(s), post ${post._id}`);
            original_urls.forEach((url, index) => {
                callDetectionModel(url, post._id.toString(), index).catch((err) =>
                    console.error(`[CustomDetector] Unhandled error for image ${index}:`, err.message)
                );
            });
        }
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }  
}

// Get Posts
export const getFeedPosts = async (req, res) => {
    try {
        const { userId } = req.auth();
        const user = await User.findById(userId)

        // User connections and followings (fallback to own posts only if user not found)
        const userIds = user
            ? [userId, ...user.connections, ...user.following]
            : [userId]
        const posts = await Post.find({user: {$in: userIds}}).populate('user').sort({createdAt: -1});

        res.json({ success: true, posts})
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Like Post
export const likePost = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { postId } = req.body;

        const post = await Post.findById(postId)

        if(post.likes_count.includes(userId)){
            post.likes_count = post.likes_count.filter(user => user !== userId)
            await post.save()
            res.json({ success: true, message: 'Post unliked' });
        } else {
            post.likes_count.push(userId)
            await post.save()
            res.json({ success: true, message: 'Post liked' });
        }
        
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}