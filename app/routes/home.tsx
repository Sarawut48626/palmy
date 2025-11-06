import { useEffect, useState } from "react";

type MenuItem = {
  id: string;
  menuName: string;
  menuPrice: number;
  menuCategory: string;
  menuAvailable: boolean;
};

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newMenu, setNewMenu] = useState({
    menuName: "",
    menuPrice: 0,
    menuCategory: "",
    menuAvailable: true,
  });
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // โหลดข้อมูลเมนูทั้งหมด
  const fetchMenu = async () => {
    try {
      const res = await fetch(`http://localhost:3000/api/menu`);
      if (!res.ok) throw new Error("โหลดข้อมูลล้มเหลว");
      const data = await res.json();
      setMenuItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  // เพิ่มเมนูใหม่
  const addMenu = async () => {
    if (!newMenu.menuName || newMenu.menuPrice <= 0 || !newMenu.menuCategory) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วนและราคาต้องมากกว่า 0");
      return;
    }
    try {
      const res = await fetch(`http://localhost:3000/api/menu`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMenu),
      });
      const data = await res.json();
      setMenuItems([...menuItems, data]);
      setNewMenu({ menuName: "", menuPrice: 0, menuCategory: "", menuAvailable: true });
    } catch (err: any) {
      setError(err.message);
    }
  };

  // ลบเมนู
  const deleteMenu = async (id: string) => {
    if (!confirm("คุณต้องการลบเมนูนี้ใช่หรือไม่?")) return;
    await fetch(`http://localhost:3000/api/menu/${id}`, { method: "DELETE" });
    setMenuItems(menuItems.filter(item => item.id !== id));
  };

  // สลับสถานะ
  const toggleAvailable = async (id: string, current: boolean) => {
    await fetch(`http://localhost:3000/api/menu/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuAvailable: !current }),
    });
    setMenuItems(menuItems.map(item => item.id === id ? { ...item, menuAvailable: !current } : item));
  };

  // อัปเดตเมนู
  const updateMenu = async () => {
    if (!editingItem) return;
    const res = await fetch(`http://localhost:3000/api/menu/${editingItem.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingItem),
    });
    if (!res.ok) throw new Error("อัปเดตไม่สำเร็จ");
    setMenuItems(menuItems.map(item => item.id === editingItem.id ? editingItem : item));
    setEditingItem(null);
  };

  if (loading) return <div className="text-center mt-20 text-gray-600">🍜 กำลังโหลดเมนูอาหาร...</div>;
  if (error) return <div className="text-center text-red-500 mt-20">เกิดข้อผิดพลาด: {error}</div>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <h1 className="text-4xl font-extrabold text-center text-orange-600 mb-8 drop-shadow-sm">
        🍽️ เมนูร้านอาหาร
      </h1>

      {/* ฟอร์มเพิ่มเมนู */}
      <div className="bg-orange-50 border border-orange-200 p-5 rounded-xl mb-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">➕ เพิ่มเมนูอาหารใหม่</h2>
        <div className="flex flex-wrap gap-3">
          <input
            className="border border-gray-300 rounded-lg p-2 flex-1 text-gray-800 focus:ring-2 focus:ring-orange-400"
            placeholder="ชื่ออาหาร"
            value={newMenu.menuName}
            onChange={e => setNewMenu({ ...newMenu, menuName: e.target.value })}
          />
          <input
            className="border border-gray-300 rounded-lg p-2 w-32 text-gray-800 focus:ring-2 focus:ring-orange-400"
            type="number"
            placeholder="ราคา"
            value={newMenu.menuPrice}
            onChange={e => setNewMenu({ ...newMenu, menuPrice: Number(e.target.value) })}
          />
          <input
            className="border border-gray-300 rounded-lg p-2 w-40 text-gray-800 focus:ring-2 focus:ring-orange-400"
            placeholder="หมวดหมู่"
            value={newMenu.menuCategory}
            onChange={e => setNewMenu({ ...newMenu, menuCategory: e.target.value })}
          />
          <button
            onClick={addMenu}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2 rounded-lg shadow transition duration-200"
          >
            เพิ่มเมนู
          </button>
        </div>
      </div>

      {/* แสดงเมนูเป็นการ์ด */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.length === 0 ? (
          <div className="col-span-full text-center text-gray-500">ยังไม่มีเมนูอาหารในร้าน 🍲</div>
        ) : (
          menuItems.map(item => (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow hover:shadow-lg transition duration-200 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{item.menuName}</h3>
                <p className="text-gray-600">หมวดหมู่: {item.menuCategory}</p>
                <p className="text-lg font-semibold text-orange-600 mt-1">{item.menuPrice} บาท</p>
                <span
                  className={`inline-block mt-3 px-3 py-1 text-sm font-medium rounded-full ${
                    item.menuAvailable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.menuAvailable ? "พร้อมขาย" : "หมด"}
                </span>
              </div>

              <div className="mt-4 flex justify-between">
                <button
                  onClick={() => toggleAvailable(item.id, item.menuAvailable)}
                  className="text-yellow-600 hover:text-yellow-800 font-semibold"
                >
                  🔄 สลับสถานะ
                </button>
                <div className="space-x-3">
                  <button
                    onClick={() => setEditingItem(item)}
                    className="text-blue-600 hover:text-blue-800 font-semibold"
                  >
                    ✏️ แก้ไข
                  </button>
                  <button
                    onClick={() => deleteMenu(item.id)}
                    className="text-red-600 hover:text-red-800 font-semibold"
                  >
                    🗑️ ลบ
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal แก้ไขเมนู */}
      {editingItem && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              ✏️ แก้ไขเมนู: {editingItem.menuName}
            </h2>
            <div className="space-y-3">
              <input
                className="w-full border rounded-lg p-2 text-gray-800"
                placeholder="ชื่ออาหาร"
                value={editingItem.menuName}
                onChange={e => setEditingItem({ ...editingItem, menuName: e.target.value })}
              />
              <input
                className="w-full border rounded-lg p-2 text-gray-800"
                type="number"
                placeholder="ราคา"
                value={editingItem.menuPrice}
                onChange={e => setEditingItem({ ...editingItem, menuPrice: Number(e.target.value) })}
              />
              <input
                className="w-full border rounded-lg p-2 text-gray-800"
                placeholder="หมวดหมู่"
                value={editingItem.menuCategory}
                onChange={e => setEditingItem({ ...editingItem, menuCategory: e.target.value })}
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingItem.menuAvailable}
                  onChange={e => setEditingItem({ ...editingItem, menuAvailable: e.target.checked })}
                />
                <span>พร้อมขาย</span>
              </label>
            </div>

            <div className="flex justify-end mt-5 gap-3">
              <button
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800"
              >
                ยกเลิก
              </button>
              <button
                onClick={updateMenu}
                className="px-4 py-2 rounded bg-orange-500 hover:bg-orange-600 text-white"
              >
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
