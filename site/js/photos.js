// Photos are made small in the browser before they go into a letter.
export const MAX_PHOTOS = 6;
const PHOTO_EDGE = 1280;

export async function shrink(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, PHOTO_EDGE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

// Fills a .thumbs box; onRemove(i) is called by a photo's × button.
export function drawThumbs(box, photos, onRemove) {
  box.replaceChildren(...photos.map((src, i) => {
    const wrap = document.createElement("div");
    wrap.className = "thumb";
    const img = document.createElement("img");
    img.src = src;
    img.alt = `Photo ${i + 1}`;
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", `Remove photo ${i + 1}`);
    del.addEventListener("click", () => onRemove(i));
    wrap.append(img, del);
    return wrap;
  }));
}
