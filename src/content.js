// --- EXACT SELECTORS FROM DETAILED DOM MARKOUP ---
const CHAT_ROW_CONTAINER = 'gem-nav-list-item[data-test-id="conversation"]';
const MENU_BUTTON_SELECTOR = 'gem-icon-button[data-test-id="actions-menu-button"] button';
const DELETE_TEXT = 'Delete';

function injectBulkTools() {
  if (document.getElementById('bulk-delete-panel')) return;

  const panel = document.createElement('div');
  panel.id = 'bulk-delete-panel';
  
  const btn = document.createElement('button');
  btn.innerText = 'Delete Selected';
  btn.addEventListener('click', processDeletion);
  
  panel.appendChild(btn);
  document.body.appendChild(panel);
}

function injectCheckboxes() {
  const chatRows = document.querySelectorAll(CHAT_ROW_CONTAINER);
  
  chatRows.forEach(row => {
    // Locate the actual clickable anchor tag inside the component
    const anchor = row.querySelector('a');
    if (!anchor || anchor.querySelector('.bulk-select-chk')) return;

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'bulk-select-chk';
    
    chk.addEventListener('click', (e) => {
      e.stopPropagation(); // Safe boundary override to prevent routing swaps
    });

    // Prepend checkbox layout directly inside the anchor block row
    anchor.insertBefore(chk, anchor.firstChild);
  });
}

async function processDeletion() {
  const checkedBoxes = document.querySelectorAll('.bulk-select-chk:checked');
  if (checkedBoxes.length === 0) {
    alert('Please select at least one chat row to clean up.');
    return;
  }

  if (!confirm(`Process absolute deletion sequence for ${checkedBoxes.length} conversation(s)?`)) return;

  for (const chk of checkedBoxes) {
    const anchorLink = chk.parentElement;
    const rowItem = anchorLink ? anchorLink.parentElement : null;
    if (!rowItem) continue;
    
    try {
      // 1. Instantly trigger hover state mechanics
      rowItem.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      rowItem.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await new Promise(r => setTimeout(r, 50)); // Slashed from 250ms

      // 2. Click the 3-dots actions menu
      const menuBtn = rowItem.querySelector(MENU_BUTTON_SELECTOR);
      if (!menuBtn) continue;
      menuBtn.click();
      
      // Fast wait for the popover menu markup to render
      await new Promise(r => setTimeout(r, 150)); // Slashed from 500ms
      
      // 3. Find and click the 'Delete' option row
      const dropdownOptions = document.querySelectorAll('.mat-mdc-menu-item, [role="menuitem"], span, button');
      let targetDeleteButton = null;
      
      for (const opt of dropdownOptions) {
        if (opt.textContent.trim().toLowerCase() === DELETE_TEXT.toLowerCase()) {
          targetDeleteButton = opt;
          break;
        }
      }
      
      if (!targetDeleteButton) continue;
      targetDeleteButton.click();
      
      // Fast wait for the confirmation modal pop-up animation window
      await new Promise(r => setTimeout(r, 200)); // Slashed from 600ms
      
      // 4. Hit the final confirmation action button
      const interactiveButtons = document.querySelectorAll('mat-dialog-container button, .mat-mdc-dialog-actions button, button');
      let finalConfirmationAsset = null;
      
      for (const btn of interactiveButtons) {
        const textValue = btn.textContent.trim().toLowerCase();
        if (textValue === 'delete' || textValue === 'confirm') {
          finalConfirmationAsset = btn;
          break;
        }
      }
      
      if (finalConfirmationAsset) {
        finalConfirmationAsset.click();
      }
      
      // Database synchronization cooldown cycle before advancing loop pointer
      await new Promise(r => setTimeout(r, 450)); // Slashed from 1500ms

    } catch (loopError) {
      console.error('Sequence handler dropped node exception trace context:', loopError);
    }
  }
  
  alert('Cleanup cycle operations processed completely.');
}

const observer = new MutationObserver(() => {
  injectBulkTools();
  injectCheckboxes();
});

observer.observe(document.body, { childList: true, subtree: true });
injectBulkTools();
injectCheckboxes();