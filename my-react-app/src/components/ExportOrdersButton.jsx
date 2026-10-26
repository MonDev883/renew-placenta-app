import { useState } from 'react';

const ExportOrdersButton = () => {
  const [isExporting, setIsExporting] = useState(false);

  const downloadOrdersCSV = async () => {
    setIsExporting(true);
    try {
      // Ensure this matches the exact key you use to save your admin token
      const token = localStorage.getItem('token'); 
      
      // Update this URL if your backend is deployed (e.g., to Render/Heroku)
      const apiUrl = 'http://localhost:4000/api/admin/export-orders';

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });

      if (!response.ok) {
        throw new Error('Failed to download CSV');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = 'orders_export.csv';
      document.body.appendChild(a);
      a.click();
      
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading CSV:", error);
      alert("Could not download the orders.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button 
      onClick={downloadOrdersCSV} 
      disabled={isExporting}
      className="export-btn" // Add your own Tailwind/CSS classes here
      style={{ padding: '8px 16px', cursor: isExporting ? 'not-allowed' : 'pointer' }}
    >
      {isExporting ? 'Exporting...' : 'Download CSV'}
    </button>
  );
};

export default ExportOrdersButton;