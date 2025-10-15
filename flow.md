## 🏗 Flow of the Comic System

### 1. **Creator Onboards**

- User signs up, chooses role = `creator`.
- Once verified, they can start creating comics.

---

### 2. **Comic Creation**

- Creator makes a new **Comic** record (title, description, genre, cover, etc.).
- Initially, status = `draft`.
- Example:

```json
{
  "title": "Shadow Realm",
  "description": "Dark fantasy about warriors...",
  "genre": ["fantasy", "action"],
  "status": "draft",
  "publishType": "nft",
  "creatorId": "user123"
}
```

---

### 3. **Add Chapters**

- Creator adds **Chapters** to the comic.
- Example: "Chapter 1: The Awakening"
  Links back to `comicId = Shadow Realm`.
- Chapters are sequentially numbered and hold references to `pages`.

---

### 4. **Add Pages**

- Each **Page** belongs to a chapter.
- Supports different layouts:

  - **Image comic style** → `contentType: "image"`, `imageUrl` points to CDN.
  - **Light novel style** → `contentType: "text"`, `textContent` is stored.
  - **Webtoon/mixed** → `contentType: "mixed"`, could use both.

Example Page:

```json
{
  "chapterId": "chapter1",
  "pageNumber": 1,
  "contentType": "image",
  "imageUrl": "https://cdn.comics.com/shadowrealm/ch1/page1.png"
}
```

---

### 5. **Publishing**

- When creator is ready → mark Comic `status: "published"`.
- `publishType` decides monetization:

  - `"free"` → any reader can view.
  - `"nft"` → locked behind NFT ownership OR paid purchase.

- `price` can be set (if not free).

---

### 6. **NFT Minting**

- If `publishType = "nft"`:

  - Call blockchain API (Polygon, Ethereum, etc.).
  - Store minting details in `nftDetails`:

    ```json
    {
      "mintStatus": "minted",
      "tokenId": "10001",
      "contractAddress": "0xABC...",
      "maxSupply": 100,
      "currentSupply": 5,
      "royaltyPercentage": 10
    }
    ```

- Now this comic can be traded as NFT.
- (Optional) extend NFT minting to chapters or even single pages (rare editions).

---

### 7. **Reader Experience**

- A **reader** visits marketplace:

  - Sees list of published comics.
  - If comic is free → can read directly.
  - If comic is NFT → needs to purchase/mint.

- They open comic → see chapters → open chapter → load pages.

---

### 8. **Stats Tracking**

- Each time a comic is read:

  - Increment `views`.

- If reader clicks like:

  - Increment `likes`.

- This data feeds into trending, popular lists, etc.

---

## 🔹 Why This Works Well

- **Scalability** → You can add 1000s of pages without bloating one document.
- **Flexibility** → Works for manga-style comics, novels, webtoons, or custom designed pages.
- **NFT Ready** → You can mint whole comic OR individual parts.
- **Marketplace Friendly** → Clear separation: Comic (product), Chapter (structure), Page (content).

---

⚡️ Example User Flow:

1. Creator → creates Comic “Shadow Realm”
2. Adds Chapter 1 + Chapter 2
3. Uploads pages (images for Ch.1, mixed for Ch.2)
4. Publishes with `publishType: nft`, price = $10
5. Marketplace shows Comic → readers can mint NFT to unlock

Ah nice question 👍 — if users will be uploading different **manga**, you need a structure that can:

1. **Group comics/manga by creator (user)**

   - So each creator can upload their own manga.
   - Example: `user -> manga -> chapters -> pages`.

2. **Support multiple titles per creator**

   - A creator might upload more than one manga.

3. **Keep the API predictable**

   - Readers can browse **all manga** (marketplace) or filter by creator.

---

### 🔹 Model Hierarchy

```
User (creator)
 └── Comic (manga title: "Naruto")
      └── Chapter (chapter 1, 2, 3...)
           └── Page (images for each chapter)
```

---

### 🔹 API Design (REST style)

- **Comics (Manga)**

  - `POST /comics` → create a new manga (title, description, cover, genre, publishType, etc.)
  - `GET /comics` → list all manga (marketplace)
  - `GET /comics/:comicId` → get a single manga
  - `GET /users/:userId/comics` → list all manga from a specific creator

- **Chapters**

  - `POST /comics/:comicId/chapters` → add chapter to manga
  - `GET /comics/:comicId/chapters` → list chapters of a manga
  - `GET /chapters/:chapterId` → get single chapter

- **Pages**

  - `POST /chapters/:chapterId/pages` → add pages (images) to a chapter
  - `GET /chapters/:chapterId/pages` → list pages for a chapter

---

### 🔹 Example Workflow

1. **Creator uploads a new manga**

   ```http
   POST /comics
   {
     "title": "Attack on Titans",
     "description": "Humanity vs Titans...",
     "genre": ["action", "fantasy"],
     "publishType": "free"
   }
   ```

2. **They add a chapter**

   ```http
   POST /comics/:comicId/chapters
   {
     "chapterNumber": 1,
     "title": "The Fall of Wall Maria"
   }
   ```

3. **They upload pages (images) for the chapter**

   ```http
   POST /chapters/:chapterId/pages
   {
     "pages": ["page1.png", "page2.png", "page3.png"]
   }
   ```

4. **Reader browses manga marketplace**

   ```http
   GET /comics
   ```

5. **Reader reads a chapter’s pages**

   ```http
   GET /chapters/:chapterId/pages
   ```
   
```css
[Frontend]  →  [Backend API]  →  [Pinata IPFS]  →  [Blockchain minting]
    ↑             ↓
  multiple     root CID
  images       + metadata.json

```

```ts
// ComicUpload.tsx
import React, { useState } from "react";
import axios from "axios";

export default function ComicUpload() {
  const [files, setFiles] = useState<FileList | null>(null);

  const handleUpload = async () => {
    if (!files) return alert("Select images first!");
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("pages", file));
    formData.append("title", "The Legend #1");
    formData.append("artist", "John Doe");

    const res = await axios.post("/api/comics/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    console.log("Comic uploaded:", res.data);
  };

  return (
    <div>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => setFiles(e.target.files)}
      />
      <button onClick={handleUpload}>Upload Comic</button>
    </div>
  );
}
```

```ts
// routes/comicUpload.ts
import express from "express";
import multer from "multer";
import axios from "axios";
import fs from "fs";
import path from "path";
import FormData from "form-data";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();
const upload = multer({ dest: "uploads/" });
const PINATA_JWT = process.env.PINATA_JWT!;
const PINATA_URL = "https://api.pinata.cloud/pinning/pinFileToIPFS";

router.post("/upload", upload.array("pages", 20), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    const { title, artist } = req.body;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No images uploaded." });
    }

    const formData = new FormData();

    for (const file of files) {
      const stream = fs.createReadStream(file.path);
      formData.append("file", stream, {
        filepath: `${title}/${file.originalname}`, // ensures folder structure
      });
    }

    const metadata = JSON.stringify({
      name: title,
      keyvalues: { artist, project: "ComicNFT" },
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({ cidVersion: 1 });
    formData.append("pinataOptions", options);

    const response = await axios.post(PINATA_URL, formData, {
      maxBodyLength: Infinity,
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
        ...formData.getHeaders(),
      },
    });

    const rootCid = response.data.IpfsHash;

    // Create metadata.json
    const metadataJson = {
      name: title,
      description: `${title} — a comic by ${artist}`,
      image: `ipfs://${rootCid}/${files[0].originalname}`, // first image as cover
      animation_url: `ipfs://${rootCid}/pages.json`, // optional manifest
      attributes: [
        { trait_type: "Pages", value: files.length },
        { trait_type: "Artist", value: artist },
      ],
    };

    // Optionally upload metadata.json itself
    const metaForm = new FormData();
    metaForm.append("file", Buffer.from(JSON.stringify(metadataJson)), {
      filepath: `${title}/metadata.json`,
    });

    const metaRes = await axios.post(PINATA_URL, metaForm, {
      maxBodyLength: Infinity,
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
        ...metaForm.getHeaders(),
      },
    });

    const metadataCid = metaRes.data.IpfsHash;

    // Cleanup local temp files
    for (const file of files) fs.unlinkSync(file.path);

    return res.status(200).json({
      success: true,
      rootCid,
      metadataCid,
      imagePreview: `https://gateway.pinata.cloud/ipfs/${rootCid}/${files[0].originalname}`,
      metadataUrl: `ipfs://${metadataCid}`,
    });
  } catch (err: any) {
    console.error("Error uploading comic:", err);
    return res
      .status(500)
      .json({ error: "Upload failed", details: err.message });
  }
});

export default router;

// server.ts
import express from "express";
import comicUpload from "./routes/comicUpload.js";

const app = express();
app.use(express.json());
app.use("/api/comics", comicUpload);

app.listen(4000, () =>
  console.log("✅ Server running on http://localhost:4000")
);

{
  "success": true,
  "rootCid": "QmComicFolder123",
  "metadataCid": "QmMetadata456",
  "imagePreview": "https://gateway.pinata.cloud/ipfs/QmComicFolder123/cover.png",
  "metadataUrl": "ipfs://QmMetadata456"
}

```

Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4ZTYyNTA0NzBlOTVlOTIzY2MzOGZkOCIsInJvbGVzIjpbInJlYWRlciIsImNyZWF0b3IiLCJjcmVhdG9yIl0sImlhdCI6MTc2MDE1OTkxOCwiZXhwIjoxODg5NzU5OTE4fQ.p44sWdFN1iRdX1cRfuFdDpFjjf4swPpOcHaegzxC_nw

Pinata gatway Paid version: jade-major-lobster-143.mypinata.cloud
free version for Pinata gateway: 