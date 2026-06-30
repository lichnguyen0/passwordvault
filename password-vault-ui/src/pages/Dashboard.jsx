import React, { useState, useEffect } from 'react';
import { vaultAPI } from '../api/api';
import { 
  Search, Plus, Shield, Folder, Star, Copy, Edit2, Trash2, Lock, Eye, EyeOff, X, Check, ExternalLink,
  Mail, Key, FileText, Sparkles, Zap, Info, Users, MoreVertical, ChevronDown, Globe, Paperclip
} from 'lucide-react';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const months = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day} thg ${month} năm ${year} at ${hours}:${minutes} ${ampm}`;
};

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // State for the 3rd pane
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // State for form password visibility
  const [showFormPassword, setShowFormPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    websiteName: '', username: '', encryptedPassword: '', websiteUrl: '', category: 'Logins', favorite: false
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await vaultAPI.getAll();
      setItems(res.data);
    } catch (error) {
      console.error("Error fetching items", error);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  const handleCreateNew = () => {
    setSelectedItem(null);
    setFormData({ websiteName: '', username: '', encryptedPassword: '', websiteUrl: '', category: 'Logins', favorite: false });
    setShowFormPassword(false); // Reset visibility
    setIsEditing(true);
  };

  const handleEdit = () => {
    setFormData({
      websiteName: selectedItem.websiteName,
      username: selectedItem.username,
      encryptedPassword: selectedItem.encryptedPassword, 
      websiteUrl: selectedItem.websiteUrl || '',
      category: selectedItem.category,
      favorite: selectedItem.favorite
    });
    setShowFormPassword(false); // Reset visibility
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (selectedItem) {
        const res = await vaultAPI.update(selectedItem.id, formData);
        setSelectedItem(res.data);
      } else {
        const res = await vaultAPI.create(formData);
        setSelectedItem(res.data);
      }
      setIsEditing(false);
      fetchItems();
    } catch (err) {
      alert("Failed to save item.");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      await vaultAPI.delete(selectedItem.id);
      setSelectedItem(null);
      setIsEditing(false);
      fetchItems();
    }
  };

  const categories = [...new Set(items.map(i => i.category).filter(Boolean))];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.websiteName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (item.username && item.username.toLowerCase().includes(searchTerm.toLowerCase()));
    if (selectedCategory === 'All') return matchesSearch;
    if (selectedCategory === 'Favorites') return matchesSearch && item.favorite;
    return matchesSearch && item.category === selectedCategory;
  });

  const getInitials = (name) => {
    return name ? name.substring(0, 2).toUpperCase() : '??';
  };

  return (
    <div className="app-container">
      {/* Pane 1: Sidebar (Left) */}
      <div className="sidebar">
        <div className="brand">
          <div className="brand-icon"></div>
          <span className="brand-text">
            <span className="brand-text-dark">Password</span><span className="brand-text-purple">Vault</span>
          </span>
        </div>

        <div className="nav-section-title">Views</div>
        <div className={`nav-item ${selectedCategory === 'All' ? 'active' : ''}`} onClick={() => setSelectedCategory('All')}>
          <Lock size={16} /> All Items
        </div>
        <div className={`nav-item ${selectedCategory === 'Favorites' ? 'active' : ''}`} onClick={() => setSelectedCategory('Favorites')}>
          <Star size={16} /> Favorites
        </div>

        <div className="nav-section-title">Categories</div>
        {categories.map(cat => (
          <div 
            key={cat} 
            className={`nav-item ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            <Folder size={16} /> {cat}
          </div>
        ))}
      </div>

      {/* Right Content Wrapper (Topbar + Panes) */}
      <div className="content-wrapper">
        {/* Unified Topbar stretching over middle and right panes */}
        <div className="topbar">
          <div className="search-bar">
            <Search size={16} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search in Vault..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button className="primary" onClick={handleCreateNew}>
            <Plus size={16} /> New Item
          </button>
        </div>

        {/* Bottom Panes Container */}
        <div className="panes-container">
          {/* Pane 2: Middle List */}
          <div className="middle-pane">
            <div className="item-list">
              {filteredItems.map(item => (
                <div 
                  key={item.id} 
                  className={`list-item ${(selectedItem && selectedItem.id === item.id) && !isEditing ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedItem(item);
                    setIsEditing(false);
                    setShowPassword(false);
                  }}
                >
                  <div className="site-icon">{getInitials(item.websiteName)}</div>
                  <div className="item-info">
                    <div className="item-title">{item.websiteName}</div>
                    <div className="item-subtitle">{item.username || 'No username'}</div>
                  </div>
                </div>
              ))}
              {filteredItems.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No items found.
                </div>
              )}
            </div>
          </div>

          {/* Pane 3: Right Detail Panel */}
          <div className="right-pane">
            {!selectedItem && !isEditing ? (
              <div className="empty-state">
                <Shield size={64} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                <h3 style={{ opacity: 0.5 }}>Select an item to view details</h3>
              </div>
            ) : isEditing ? (
              // Edit/Create Form
              <div style={{ padding: '0 2rem 2rem 2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px', marginBottom: '0' }}>
                  <button type="button" className="action-btn-circle" onClick={() => { setIsEditing(false); if(!selectedItem) setSelectedItem(null); }} style={{ cursor: 'pointer' }}>
                    <X size={20} />
                  </button>
                  <button type="submit" form="edit-form-new" className="create-login-btn">
                    {selectedItem ? 'Lưu đăng nhập' : 'Tạo đăng nhập'}
                  </button>
                </div>
                
                <form id="edit-form-new" onSubmit={handleSave} className="edit-form-new">
                  {/* Card 1: Title */}
                  <div className="detail-card">
                    <div className="detail-row no-border">
                      <div className="detail-row-content" style={{ width: '100%' }}>
                        <div className="detail-row-label">Tiêu đề</div>
                        <input 
                          type="text" 
                          className="edit-title-input"
                          placeholder="Không có tiêu đề" 
                          value={formData.websiteName} 
                          onChange={e => setFormData({...formData, websiteName: e.target.value})} 
                          required 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Credentials */}
                  <div className="detail-card" style={{ marginBottom: '8px' }}>
                    {/* Email / Username */}
                    <div className="detail-row">
                      <div className="detail-row-left" style={{ flex: 1 }}>
                        <Users className="detail-row-icon" size={20} style={{ color: '#865fc2' }} />
                        <div className="detail-row-content" style={{ flex: 1 }}>
                          <div className="detail-row-label">Email hoặc tên người dùng</div>
                          <input 
                            type="text" 
                            className="edit-input-field"
                            placeholder="Nhập email hoặc tên người dùng" 
                            value={formData.username} 
                            onChange={e => setFormData({...formData, username: e.target.value})} 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Password */}
                    <div className="detail-row">
                      <div className="detail-row-left" style={{ flex: 1 }}>
                        <Key className="detail-row-icon" size={20} style={{ color: '#865fc2' }} />
                        <div className="detail-row-content" style={{ flex: 1 }}>
                          <div className="detail-row-label">Mật khẩu</div>
                          <input 
                            type={showFormPassword ? "text" : "password"} 
                            className="edit-input-field"
                            placeholder="Nhập mật khẩu" 
                            value={formData.encryptedPassword} 
                            onChange={e => setFormData({...formData, encryptedPassword: e.target.value})} 
                            required 
                          />
                        </div>
                      </div>
                      <div className="detail-row-right">
                        <button 
                          type="button" 
                          className="icon-btn-purple" 
                          onClick={() => setShowFormPassword(!showFormPassword)}
                          title={showFormPassword ? "Hide password" : "Show password"}
                        >
                          {showFormPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Website/URL */}
                  <div className="detail-card">
                    <div className="detail-row no-border">
                      <div className="detail-row-left" style={{ flex: 1 }}>
                        <Globe className="detail-row-icon" size={20} style={{ color: '#865fc2' }} />
                        <div className="detail-row-content" style={{ flex: 1 }}>
                          <div className="detail-row-label">Trang web</div>
                          <input 
                            type="url" 
                            className="edit-input-field"
                            placeholder="https://" 
                            value={formData.websiteUrl} 
                            onChange={e => setFormData({...formData, websiteUrl: e.target.value})} 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="add-more-link">
                      <span>+ Thêm</span>
                    </div>
                  </div>

                  {/* Card 4: Ghi chú */}
                  <div className="detail-card">
                    <div className="detail-row no-border">
                      <div className="detail-row-left" style={{ flex: 1 }}>
                        <FileText className="detail-row-icon" size={20} style={{ color: '#865fc2' }} />
                        <div className="detail-row-content" style={{ flex: 1 }}>
                          <div className="detail-row-label">Ghi chú</div>
                          <input 
                            type="text" 
                            className="edit-input-field"
                            placeholder="Thêm ghi chú" 
                            disabled
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 5: Attachments (Mock) */}
                  <div className="detail-card">
                    <div className="detail-row no-border" style={{ paddingBottom: '0.5rem' }}>
                      <div className="detail-row-left" style={{ flex: 1 }}>
                        <Paperclip className="detail-row-icon" size={20} style={{ color: '#865fc2' }} />
                        <div className="detail-row-content" style={{ flex: 1 }}>
                          <div className="detail-row-label">Tập tin đính kèm</div>
                          <div className="detail-row-value" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Tải lên tệp từ thiết bị.</div>
                        </div>
                      </div>
                    </div>
                    <div className="drag-drop-zone">
                      Chọn một tệp hoặc kéo thả vào đây
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              // View Details
              <>
                <div className="detail-header">
                  <div className="detail-title-area">
                    <h2>{selectedItem.websiteName}</h2>
                  </div>
                  <div className="detail-actions">
                    <button className="edit-btn" onClick={handleEdit}><Edit2 size={16}/> Chỉnh sửa</button>
                    <button className="icon-btn action-btn-circle" onClick={handleDelete} title="Delete" style={{ color: 'var(--danger)' }}><Trash2 size={18}/></button>
                    <button className="icon-btn" title="More"><MoreVertical size={20}/></button>
                  </div>
                </div>

                <div className="detail-body">
                  {/* Card 1: Credentials */}
                  <div className="detail-card">
                    {/* Username/Email */}
                    <div className="detail-row">
                      <div className="detail-row-left">
                        <Mail className="detail-row-icon" size={20} />
                        <div className="detail-row-content">
                          <div className="detail-row-label">Email</div>
                          <div className="detail-row-value">{selectedItem.username || '-'}</div>
                        </div>
                      </div>
                      <div className="detail-row-right">
                        {selectedItem.username && (
                          <button className="icon-btn" onClick={() => handleCopy(selectedItem.username)} title="Copy Username"><Copy size={16}/></button>
                        )}
                      </div>
                    </div>

                    {/* Password */}
                    <div className="detail-row">
                      <div className="detail-row-left">
                        <Key className="detail-row-icon" size={20} />
                        <div className="detail-row-content">
                          <div className="detail-row-label">Mật khẩu</div>
                          <div className="detail-row-value password-dots">
                            {showPassword ? selectedItem.encryptedPassword : '••••••••••••••••'}
                          </div>
                        </div>
                      </div>
                      <div className="detail-row-right">
                        <div className="danger-badge">
                          <X className="danger-badge-icon" size={14} />
                          <span>Nguy hiểm</span>
                        </div>
                        <button className="icon-btn" onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                        </button>
                        <button className="icon-btn" onClick={() => handleCopy(selectedItem.encryptedPassword)} title="Copy Password"><Copy size={16}/></button>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Notes */}
                  <div className="detail-card">
                    <div className="detail-row no-border">
                      <div className="detail-row-left">
                        <FileText className="detail-row-icon" size={20} />
                        <div className="detail-row-content">
                          <div className="detail-row-label">Ghi chú</div>
                          <div className="detail-row-value">Tạm thời</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Website/URL if exists */}
                  {selectedItem.websiteUrl && (
                    <div className="detail-card">
                      <div className="detail-row no-border">
                        <div className="detail-row-left">
                          <ExternalLink className="detail-row-icon" size={20} />
                          <div className="detail-row-content">
                            <div className="detail-row-label">Website</div>
                            <div className="detail-row-value">
                              <a href={selectedItem.websiteUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                                {selectedItem.websiteUrl}
                              </a>
                            </div>
                          </div>
                        </div>
                        <div className="detail-row-right">
                          <button className="icon-btn" onClick={() => window.open(selectedItem.websiteUrl, '_blank')}><ExternalLink size={16}/></button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card 4: Audit Info */}
                  <div className="detail-card audit-card">
                    {/* Auto fill */}
                    <div className="detail-row no-border">
                      <div className="detail-row-left">
                        <Sparkles className="detail-row-icon audit-icon" size={18} />
                        <div className="detail-row-content">
                          <div className="detail-row-title">Tự động điền mới nhất</div>
                          <div className="detail-row-subtitle">Hôm qua vào lúc 10:54 AM</div>
                        </div>
                      </div>
                    </div>

                    {/* Last Modified */}
                    <div className="detail-row no-border">
                      <div className="detail-row-left">
                        <Edit2 className="detail-row-icon audit-icon" size={18} />
                        <div className="detail-row-content">
                          <div className="detail-row-title">Chỉnh sửa đổi lần cuối</div>
                          <div className="detail-row-subtitle">{formatDate(selectedItem.updatedAt)}</div>
                        </div>
                      </div>
                    </div>

                    {/* Created */}
                    <div className="detail-row no-border">
                      <div className="detail-row-left">
                        <Zap className="detail-row-icon audit-icon" size={18} />
                        <div className="detail-row-content">
                          <div className="detail-row-title">Đã tạo</div>
                          <div className="detail-row-subtitle">{formatDate(selectedItem.createdAt)}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Accordion: More info */}
                  <div className="more-info-accordion">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Info className="more-info-icon" size={18} />
                      <span>Thông tin thêm</span>
                    </div>
                    <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
