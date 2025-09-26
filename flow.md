## 🏗 Flow of the Comic System

### 1. **Creator Onboards**

* User signs up, chooses role = `creator`.
* Once verified, they can start creating comics.

---

### 2. **Comic Creation**

* Creator makes a new **Comic** record (title, description, genre, cover, etc.).
* Initially, status = `draft`.
* Example:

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

* Creator adds **Chapters** to the comic.
* Example: "Chapter 1: The Awakening"
  Links back to `comicId = Shadow Realm`.
* Chapters are sequentially numbered and hold references to `pages`.

---

### 4. **Add Pages**

* Each **Page** belongs to a chapter.
* Supports different layouts:

  * **Image comic style** → `contentType: "image"`, `imageUrl` points to CDN.
  * **Light novel style** → `contentType: "text"`, `textContent` is stored.
  * **Webtoon/mixed** → `contentType: "mixed"`, could use both.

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

* When creator is ready → mark Comic `status: "published"`.
* `publishType` decides monetization:

  * `"free"` → any reader can view.
  * `"nft"` → locked behind NFT ownership OR paid purchase.
* `price` can be set (if not free).

---

### 6. **NFT Minting**

* If `publishType = "nft"`:

  * Call blockchain API (Polygon, Ethereum, etc.).
  * Store minting details in `nftDetails`:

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
* Now this comic can be traded as NFT.
* (Optional) extend NFT minting to chapters or even single pages (rare editions).

---

### 7. **Reader Experience**

* A **reader** visits marketplace:

  * Sees list of published comics.
  * If comic is free → can read directly.
  * If comic is NFT → needs to purchase/mint.
* They open comic → see chapters → open chapter → load pages.

---

### 8. **Stats Tracking**

* Each time a comic is read:

  * Increment `views`.
* If reader clicks like:

  * Increment `likes`.
* This data feeds into trending, popular lists, etc.

---

## 🔹 Why This Works Well

* **Scalability** → You can add 1000s of pages without bloating one document.
* **Flexibility** → Works for manga-style comics, novels, webtoons, or custom designed pages.
* **NFT Ready** → You can mint whole comic OR individual parts.
* **Marketplace Friendly** → Clear separation: Comic (product), Chapter (structure), Page (content).

---

⚡️ Example User Flow:

1. Creator → creates Comic “Shadow Realm”
2. Adds Chapter 1 + Chapter 2
3. Uploads pages (images for Ch.1, mixed for Ch.2)
4. Publishes with `publishType: nft`, price = $10
5. Marketplace shows Comic → readers can mint NFT to unlock



Ah nice question 👍 — if users will be uploading different **manga**, you need a structure that can:

1. **Group comics/manga by creator (user)**

   * So each creator can upload their own manga.
   * Example: `user -> manga -> chapters -> pages`.

2. **Support multiple titles per creator**

   * A creator might upload more than one manga.

3. **Keep the API predictable**

   * Readers can browse **all manga** (marketplace) or filter by creator.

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

* **Comics (Manga)**

  * `POST /comics` → create a new manga (title, description, cover, genre, publishType, etc.)
  * `GET /comics` → list all manga (marketplace)
  * `GET /comics/:comicId` → get a single manga
  * `GET /users/:userId/comics` → list all manga from a specific creator

* **Chapters**

  * `POST /comics/:comicId/chapters` → add chapter to manga
  * `GET /comics/:comicId/chapters` → list chapters of a manga
  * `GET /chapters/:chapterId` → get single chapter

* **Pages**

  * `POST /chapters/:chapterId/pages` → add pages (images) to a chapter
  * `GET /chapters/:chapterId/pages` → list pages for a chapter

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

