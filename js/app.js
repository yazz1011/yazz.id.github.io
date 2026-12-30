const config = window.MATERIKU_CONFIG;
const isConfigured = config &&
  !config.SUPABASE_URL.includes("TEMPEL_") &&
  !config.SUPABASE_ANON_KEY.includes("TEMPEL_");

let supabaseClient = null;
if (isConfigured && window.supabase) {
  supabaseClient = window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
}

const listElement = document.getElementById("materiList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
let allMaterials = [];

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function showSetupMessage() {
  listElement.innerHTML = '<div class="loading-card">Website hampir siap. Hubungkan Supabase terlebih dahulu dengan mengikuti panduan README.</div>';
}

function renderMaterials() {
  const keyword = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filtered = allMaterials.filter(item => {
    const matchesText = (item.title + " " + (item.description || "")).toLowerCase().includes(keyword);
    const matchesCategory = !category || item.category === category;
    return matchesText && matchesCategory;
  });

  document.getElementById("totalMateri").textContent = allMaterials.length;
  if (!filtered.length) {
    listElement.innerHTML = "";
    document.getElementById("emptyMessage").hidden = false;
    return;
  }
  document.getElementById("emptyMessage").hidden = true;
  listElement.innerHTML = filtered.map(item => {
    const fileUrl = supabaseClient.storage.from(config.BUCKET_NAME).getPublicUrl(item.file_path).data.publicUrl;
    const date = new Date(item.created_at).toLocaleDateString("id-ID", {day:"numeric", month:"short", year:"numeric"});
    return `<article class="material-card">
      <div class="material-top"><div class="pdf-icon">PDF</div><span class="category-tag">${escapeHtml(item.category)}</span></div>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.description || "Tidak ada deskripsi untuk materi ini.")}</p>
      <div class="material-meta">Ditambahkan ${date}</div>
      <div class="card-actions"><a class="read-link" href="${fileUrl}" target="_blank" rel="noopener">Baca PDF ↗</a><a class="download-link" href="${fileUrl}" download>Unduh ↓</a></div>
    </article>`;
  }).join("");
}

async function loadMaterials() {
  if (!supabaseClient) { showSetupMessage(); return; }
  const { data, error } = await supabaseClient
    .from("materials")
    .select("id,title,category,description,file_path,created_at")
    .eq("status", "approved")
    .order("created_at", {ascending:false});
  if (error) {
    listElement.innerHTML = '<div class="loading-card">Materi belum dapat dimuat. Periksa konfigurasi Supabase dan kebijakan database.</div>';
    console.error(error);
    return;
  }
  allMaterials = data || [];
  renderMaterials();
}

searchInput.addEventListener("input", renderMaterials);
categoryFilter.addEventListener("change", renderMaterials);

const fileInput = document.getElementById("fileInput");
fileInput.addEventListener("change", () => {
  document.getElementById("fileLabel").textContent = fileInput.files[0]?.name || "Pilih file PDF";
});

document.getElementById("uploadForm").addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.getElementById("uploadMessage");
  const button = document.getElementById("submitButton");
  message.className = "upload-message";
  if (!supabaseClient) {
    message.textContent = "Supabase belum dikonfigurasi. Ikuti langkah pada README terlebih dahulu.";
    message.classList.add("error");
    return;
  }

  const title = document.getElementById("titleInput").value.trim();
  const category = document.getElementById("categoryInput").value;
  const description = document.getElementById("descriptionInput").value.trim();
  const file = fileInput.files[0];

  if (!file) { message.textContent = "Pilih file PDF terlebih dahulu."; message.classList.add("error"); return; }
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    message.textContent = "File harus berformat PDF."; message.classList.add("error"); return;
  }
  if (file.size > 10 * 1024 * 1024) {
    message.textContent = "Ukuran file maksimal 10 MB."; message.classList.add("error"); return;
  }

  button.disabled = true;
  button.textContent = "Mengunggah...";
  try {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
    const filePath = `${crypto.randomUUID()}-${safeName}`;
    const { error: storageError } = await supabaseClient.storage.from(config.BUCKET_NAME).upload(filePath, file, {
      contentType: "application/pdf", upsert: false
    });
    if (storageError) throw storageError;

    const { error: insertError } = await supabaseClient.from("materials").insert({
      title, category, description, file_path: filePath, status: "pending"
    });
    if (insertError) {
      await supabaseClient.storage.from(config.BUCKET_NAME).remove([filePath]);
      throw insertError;
    }

    message.textContent = "Berhasil dikirim! Materi menunggu pemeriksaan admin sebelum ditampilkan.";
    message.classList.add("success");
    event.target.reset();
    document.getElementById("fileLabel").textContent = "Pilih file PDF";
  } catch (error) {
    console.error(error);
    message.textContent = "Upload gagal: " + (error.message || "periksa koneksi dan pengaturan Supabase.");
    message.classList.add("error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Kirim untuk ditinjau <span>→</span>';
  }
});

loadMaterials();
