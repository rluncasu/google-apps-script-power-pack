function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('Custom Menu')
      .addItem('First item', 'menuItem1')
      .addItem('Second item', 'menuItem2')
      .addToUi();
}

function menuItem1() {
  SpreadsheetApp.getUi() // SpreadsheetApp should be highlighted
     .alert('You clicked the first menu item!');
  
  const files = DriveApp.getFiles(); // DriveApp should be highlighted
  while (files.hasNext()) {
    var file = files.next();
    Logger.log(file.getName()); // Logger should be highlighted
  }
}
