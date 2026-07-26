function getAdminPassword() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var settingsSheet = ss.getSheetByName("Settings");
  if (settingsSheet) {
    var pwd = settingsSheet.getRange("B1").getValue();
    return pwd ? String(pwd).trim() : "admin123";
  }
  return "admin123";
}

function getOrdersSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName("Orders") || ss.getSheets()[0];
}

function doPost(e) {
  var action = e.parameter.action || 'create';
  var sheet = getOrdersSheet();
  
  if (action === 'create') {
    var orderId = e.parameter['Order ID'] || "ORD-" + Math.floor(Math.random() * 100000);
    var timestamp = e.parameter.Timestamp || new Date().toLocaleString();
    var name = e.parameter.Name || "Unknown";
    var phone = e.parameter.Phone || "Unknown";
    var address = e.parameter.Address || "Unknown";
    var details = e.parameter['Order Details'] || "None";
    var total = e.parameter['Total Amount'] || "₹0";
    
    // Default statuses
    var paymentStatus = "Pending";
    var paymentMethod = "Cash";
    var packingStatus = "Not Started";
    var deliveryStatus = "Pending";
    var otherNotes = ""; // Default empty notes
    
    // Append data as a new row
    sheet.appendRow([orderId, timestamp, name, phone, address, details, total, paymentStatus, paymentMethod, packingStatus, deliveryStatus, otherNotes]);
    
    return ContentService.createTextOutput("Created").setMimeType(ContentService.MimeType.TEXT);
  } 
  else if (action === 'update') {
    // Password protection for updates
    var providedPwd = e.parameter.password || "";
    if (providedPwd !== getAdminPassword()) {
      return ContentService.createTextOutput("Error: Unauthorized").setMimeType(ContentService.MimeType.TEXT);
    }
  
    var orderId = e.parameter['Order ID'];
    var field = e.parameter.field;
    var value = e.parameter.value;
    
    if (!orderId || !field) {
      return ContentService.createTextOutput("Error: Missing parameters").setMimeType(ContentService.MimeType.TEXT);
    }
    
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var colIndex = headers.indexOf(field);
    var orderIdIndex = headers.indexOf("Order ID");
    
    if (colIndex === -1 || orderIdIndex === -1) {
      return ContentService.createTextOutput("Error: Invalid field or Order ID column missing").setMimeType(ContentService.MimeType.TEXT);
    }
    
    // Find the row
    for (var i = 1; i < data.length; i++) {
      if (data[i][orderIdIndex] == orderId) {
        // Update the cell (row and col are 1-indexed)
        sheet.getRange(i + 1, colIndex + 1).setValue(value);
        return ContentService.createTextOutput("Updated").setMimeType(ContentService.MimeType.TEXT);
      }
    }
    return ContentService.createTextOutput("Error: Order not found").setMimeType(ContentService.MimeType.TEXT);
  }
}

function doGet(e) {
  var providedPwd = e.parameter.password || "";
  
  if (providedPwd !== getAdminPassword()) {
    return ContentService.createTextOutput(JSON.stringify({ error: "Unauthorized" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = getOrdersSheet();
  var data = sheet.getDataRange().getValues();
  
  var headers = data[0];
  var orders = [];
  
  // Loop through rows (skip header row)
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var order = {};
    for (var j = 0; j < headers.length; j++) {
      order[headers[j]] = row[j];
    }
    orders.push(order);
  }
  
  // Return the orders as JSON
  return ContentService.createTextOutput(JSON.stringify(orders))
    .setMimeType(ContentService.MimeType.JSON);
}
