# Global Deployment Guide: SocialSaver

To make your website work for everyone in the world, your backend server needs to be hosted on the internet (not just on your PC). 

Follow these steps to deploy your backend for **FREE**:

## Step 1: Push your code to GitHub
If you haven't already, create a repository on GitHub and push the `server` folder (or the whole project).

## Step 2: Choose a Cloud Platform (Recommended: Render.com)
Render is a free and very easy-to-use platform for Node.js apps.

1.  **Sign up** at [Render.com](https://render.com).
2.  Click **New +** and select **Web Service**.
3.  Connect your GitHub repository.
4.  Set the following configuration:
    - **Root Directory**: `server`
    - **Build Command**: `npm install`
    - **Start Command**: `node index.js`
5.  Click **Advanced** and add **Environment Variables**:
    - `TELEGRAM_TOKEN`: Your bot token
    - `NODE_ENV`: `production`

## Step 3: Get your Public URL
Once deployed, Render will give you a URL like `https://social-downloader-backend.onrender.com`.

## Step 4: Update the Frontend
1.  Go to your project's root folder on your PC.
2.  Open the `.env` file I created.
3.  Change `VITE_API_URL` to your new Render URL:
    ```
    VITE_API_URL=https://social-downloader-backend.onrender.com
    ```
4.  Run `npm run build` to update the `dist` folder.
5.  Deploy the new `dist` folder to Netlify.

---

### Important Notes
- **HTTPS**: Netlify is HTTPS, so your backend MUST be HTTPS. Render provides this automatically.
- **24/7**: The Telegram bot will run 24/7 on Render. Note that the free tier might sleep after 15 mins of inactivity, but it will wake up instantly when a request comes in.
