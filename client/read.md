```bash
### When sending full comic with chapters + pages (structured JSON)
const formData = new FormData();

const comicData = {
  title: "My Awesome Comic",
  description: "This is a full comic",
  genre: ["Action", "Adventure"],
  tags: ["seed", "demo"],
  publishType: "nft",
  status: "published",
  nftDetails: {
    price: 10,
    maxSupply: 100,
    royaltyPercentage: 5
  },
  chapters: [
    {
      chapterNumber: 1,
      title: "Chapter 1",
      pages: [
        { pageNumber: 1, contentType: "image", imageUrl: "path/to/image1.jpg" },
        { pageNumber: 2, contentType: "text", textContent: "Text content here" }
      ]
    },
    {
      chapterNumber: 2,
      title: "Chapter 2",
      pages: [
        { pageNumber: 1, contentType: "image", imageUrl: "path/to/image2.jpg" },
        { pageNumber: 2, contentType: "text", textContent: "More text" }
      ]
    }
  ]
};

// Convert JSON to string
formData.append("comicData", JSON.stringify(comicData));

// Optionally send a cover image
formData.append("coverImage", fileInput.files[0]);

// POST request
await fetch("/api/comics/full", {
  method: "POST",
  body: formData
});

```

```bash
#### When just dropping images (no structured JSON chapters)
const formData = new FormData();

const comicData = {
  title: "Dropped Image Comic",
  description: "Comic created by dropping images",
  genre: ["Action"],
  publishType: "free"
};

// Convert to JSON string
formData.append("comicData", JSON.stringify(comicData));

// Append all dropped images
for (let i = 0; i < droppedFiles.length; i++) {
  formData.append("pages", droppedFiles[i]);
}

// Optionally a cover image (first image can be used)
formData.append("coverImage", droppedFiles[0]);

// POST request
await fetch("/api/comics/full", {
  method: "POST",
  body: formData
});


```