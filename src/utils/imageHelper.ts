/**
 * Mengompres foto makanan di sisi klien (browser canvas) agar aman disimpan
 * di localStorage maupun dikirim ke Firebase RTDB tanpa membengkakkan ukuran.
 */
export function compressFoodPhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type || !file.type.startsWith('image/')) {
      reject(new Error('Pilih berkas gambar (JPG, PNG, atau WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      reject(new Error('Gagal membaca berkas foto. Coba pilih foto lain.'));
    };

    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Data gambar kosong.'));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        reject(new Error('Format gambar tidak dapat diproses browser.'));
      };
      img.onload = () => {
        const maxSide = 720;
        let width = img.naturalWidth || 720;
        let height = img.naturalHeight || 540;

        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung kanvas pemrosesan gambar.'));
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        resolve(compressed);
      };
      img.src = result;
    };

    reader.readAsDataURL(file);
  });
}
