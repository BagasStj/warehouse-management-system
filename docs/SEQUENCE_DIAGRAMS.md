# Sequence Diagrams — Warehouse Management System

## 1. Management User — View Flow (Read-Only)

```mermaid
sequenceDiagram
    title Management User — View Flow

    actor M as Management User
    participant LP as Login Page
    participant CV as Convex DB
    participant FS as Food Stock Page
    participant IS as Ingredient Stock Page

    M->>LP: Input username + password (role: management)
    LP->>CV: mutation(api.users.login, {username, password})
    CV-->>LP: {id, name, role: "management"}
    LP->>LP: storeUser() → localStorage
    LP-->>M: Redirect → /management/food-stock

    Note over M,IS: Management hanya dapat melihat data (read-only)

    M->>FS: Buka Stok Makanan
    FS->>CV: useQuery(api.menu.listWithAvailability)
    CV-->>FS: Menu list + availability per BOM (real-time subscription)
    FS-->>M: Tampilkan tabel menu + status tersedia/sold out

    M->>IS: Buka Stok Bahan Makanan
    IS->>CV: useQuery(api.ingredients.list)
    CV-->>IS: Daftar bahan + stok saat ini (real-time)
    IS-->>M: Tampilkan tabel bahan + badge status (AMAN/SEDANG/KRITIS)

    Note over CV,IS: Setiap perubahan stok dari Admin terdekat langsung<br/>diperbarui di layar Management tanpa refresh
```

---

## 2. Admin Warehouse — CRUD Flow

```mermaid
sequenceDiagram
    title Admin Warehouse — CRUD Flow

    actor AW as Admin Warehouse
    participant LP as Login Page
    participant CV as Convex DB
    participant UI as Admin Dashboard

    AW->>LP: Input username + password (role: admin)
    LP->>CV: mutation(api.users.login, {username, password})
    CV-->>LP: {id, name, role: "admin"}
    LP->>LP: storeUser() → localStorage
    LP-->>AW: Redirect → /admin

    rect rgb(20, 40, 20)
        Note over AW,CV: CRUD Stok Bahan Makanan
        AW->>UI: Buka /admin/ingredients
        UI->>CV: useQuery(api.ingredients.list)
        CV-->>UI: Daftar bahan makanan

        AW->>UI: Tambah bahan (klik "+ Tambah Bahan")
        UI->>CV: mutation(api.ingredients.create, {name, unit, currentStock, ...})
        CV-->>UI: ID bahan baru + list diperbarui real-time

        AW->>UI: Edit bahan (klik ikon pensil)
        UI->>CV: mutation(api.ingredients.update, {id, ...updates})
        CV-->>UI: Data diperbarui

        AW->>UI: Hapus bahan (klik ikon hapus)
        UI->>CV: mutation(api.ingredients.remove, {id})
        CV->>CV: Hapus resep terkait
        CV-->>UI: Bahan & resep dihapus
    end

    rect rgb(20, 20, 40)
        Note over AW,CV: CRUD Menu
        AW->>UI: Buka /admin/menu
        AW->>UI: Tambah/Edit/Hapus menu
        UI->>CV: mutation(api.menu.create | update | remove, {...})
        CV-->>UI: Menu diperbarui

        AW->>UI: Toggle status aktif/nonaktif
        UI->>CV: mutation(api.menu.update, {id, isActive: !current})
        CV-->>UI: Status berubah
    end

    rect rgb(40, 20, 20)
        Note over AW,CV: Set Resep / BOM (Bill of Materials)
        AW->>UI: Buka /admin/recipes
        UI->>CV: useQuery(api.recipes.listAll)
        CV-->>UI: Semua resep + info menu & bahan

        AW->>UI: Expand menu → Tambah Bahan ke Resep
        UI->>CV: mutation(api.recipes.upsert, {menuId, ingredientId, quantity, unit})
        CV-->>UI: Resep disimpan

        AW->>UI: Hapus bahan dari resep
        UI->>CV: mutation(api.recipes.removeItem, {id})
        CV-->>UI: Entri resep dihapus
    end

    rect rgb(40, 30, 10)
        Note over AW,CV: Stock In & Penyesuaian
        AW->>UI: Buka /admin/stock-in
        AW->>UI: Klik "Stock In" pada bahan
        UI->>CV: mutation(api.ingredients.stockIn, {id, quantity, reason})
        CV->>CV: currentStock += quantity
        CV->>CV: Insert stockTransaction {type: "in"}
        CV-->>UI: Stok diperbarui + transaksi tercatat

        AW->>UI: Klik "Adjust" (stock opname)
        UI->>CV: mutation(api.ingredients.stockAdjustment, {id, newStock, reason})
        CV->>CV: currentStock = newStock
        CV->>CV: Insert stockTransaction {type: "adjustment"}
        CV-->>UI: Stok disesuaikan
    end
```

---

## 3. Alur Otomatis — Pengurangan Stok saat Pesanan Masuk

```mermaid
sequenceDiagram
    title Alur Pesanan → Pengurangan Stok Otomatis

    actor C as Customer (F&B App)
    participant OM as Order System
    participant BOM as Recipe/BOM Engine (Convex)
    participant WMS as Warehouse Stock (Convex DB)
    participant MUI as Management UI (Real-time)

    C->>OM: Pesan menu (contoh: Nasi Goreng × 2)
    OM->>BOM: getByMenu(menuId: NasiGorengId)
    BOM->>WMS: useQuery(api.recipes.getByMenu)
    WMS-->>BOM: [{bahan: Beras, qty: 0.2kg}, {bahan: Telur, qty: 1pcs}, ...]

    BOM->>WMS: Cek stok tiap bahan
    WMS-->>BOM: {Beras: 50kg, Telur: 120pcs, ...}

    alt Semua bahan tersedia (stok ≥ qty × jumlah porsi)
        BOM-->>OM: ✓ Stok cukup — lanjutkan pesanan
        OM->>WMS: mutation(api.ingredients.stockOut per bahan)
        Note over WMS: Beras: 50 → 49.6 kg (-0.4kg untuk 2 porsi)<br/>Telur: 120 → 118 pcs (-2 pcs)
        WMS->>WMS: Insert stockTransaction {type: "out"}
        WMS-->>MUI: 🔄 Real-time update otomatis ke Management UI
        MUI-->>MUI: Stok Bahan diperbarui tanpa refresh
        OM-->>C: ✓ Pesanan dikonfirmasi
    else Bahan tidak cukup
        BOM-->>OM: ✗ Stok tidak cukup
        OM->>WMS: mutation(api.menu.update, {isActive: false})
        WMS-->>MUI: Menu berubah → SOLD OUT (real-time)
        OM-->>C: ✗ Menu tidak tersedia (Sold Out)
    end
```

---

## Ringkasan Hak Akses

| Fitur | Management | Admin Warehouse |
|---|---|---|
| Lihat Stok Makanan | ✅ Real-time | ✅ |
| Lihat Stok Bahan | ✅ Real-time | ✅ |
| CRUD Bahan Makanan | ❌ | ✅ |
| CRUD Menu | ❌ | ✅ |
| Set Harga Menu | ❌ | ✅ |
| Set Resep / BOM | ❌ | ✅ |
| Stock In | ❌ | ✅ |
| Stock Adjustment | ❌ | ✅ |
| Lihat Riwayat Transaksi | ❌ | ✅ |
