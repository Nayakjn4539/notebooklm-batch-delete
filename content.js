// NotebookLM Batch Delete - content.js 3.2

(function() {
  console.log('[NB Batch Delete] Initializing v3.2 (Robust Confirm)...');

  const STATE = {
    selectedIds: new Set(), // Format: "Title##Index"
    isActionBarVisible: false
  };

  /**
   * Checks if we are on a valid Notebook page (not the dashboard).
   */
  function isNotebookPage() {
      return window.location.href.includes('/notebook/') && !window.location.href.endsWith('notebooklm.google.com/');
  }

  // --- UI Components ---

  function createActionBar() {
    if (document.getElementById('nb-batch-action-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'nb-batch-action-bar';
    bar.className = 'nb-batch-action-bar glass-panel';
    bar.innerHTML = `
      <div class="nb-batch-content">
        <div class="nb-batch-left">
          <span class="nb-batch-counter">0 selected</span>
        </div>
        <div class="nb-batch-right">
          <button class="nb-batch-btn secondary" id="nb-batch-select-all">Select All</button>
          <button class="nb-batch-btn primary" id="nb-batch-delete-btn" title="Delete Selected">
             <span class="nb-btn-icon">
               <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 -960 960 960" width="20" fill="currentColor">
                <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/>
              </svg>
             </span>
             <span class="nb-btn-text">Delete</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(bar);

    document.getElementById('nb-batch-delete-btn').addEventListener('click', deleteSelectedItems);
    document.getElementById('nb-batch-select-all').addEventListener('click', toggleSelectAll);
  }

  function updateActionBar() {
    // 1. Validate State
    const activeCheckboxes = document.querySelectorAll('.nb-batch-checkbox');
    const activeMap = new Map();
    activeCheckboxes.forEach(cb => activeMap.set(cb.dataset.nbId, cb));
    
    for (const id of STATE.selectedIds) {
        if (!activeMap.has(id)) {
            STATE.selectedIds.delete(id);
        }
    }

    // 2. Update UI
    const bar = document.getElementById('nb-batch-action-bar');
    const counter = bar.querySelector('.nb-batch-counter');
    const count = STATE.selectedIds.size;

    counter.textContent = `${count} selected`;
    
    const selectAllBtn = document.getElementById('nb-batch-select-all');
    if (selectAllBtn) {
        const totalChecks = activeCheckboxes.length;
        if (count > 0 && count === totalChecks && totalChecks > 0) {
            selectAllBtn.textContent = "Unselect All";
        } else {
             selectAllBtn.textContent = "Select All";
        }
    }

    if (count > 0 && !STATE.isActionBarVisible) {
      bar.classList.add('visible');
      STATE.isActionBarVisible = true;
    } else if (count === 0 && STATE.isActionBarVisible) {
      bar.classList.remove('visible');
      STATE.isActionBarVisible = false;
    }
  }

  function toggleSelectAll() {
      const allCheckboxes = document.querySelectorAll('.nb-batch-checkbox');
      const allSelected = Array.from(allCheckboxes).every(cb => cb.checked);
      
      allCheckboxes.forEach(cb => {
          if (allSelected) {
              if (cb.checked) cb.click(); 
          } else {
              if (!cb.checked) cb.click();
          }
      });
  }

  // --- Injection Logic ---

  function injectCheckboxes() {
    if (!isNotebookPage()) return;
    
    const labelContainers = document.querySelectorAll('.artifact-labels-action-container');
    
    labelContainers.forEach((labelContainer, index) => {
        const itemContainer = labelContainer.parentElement;
        if (!itemContainer) return;
        
        if (!itemContainer.innerText && !itemContainer.querySelector('button')) return;

        if (getComputedStyle(itemContainer).overflow !== 'visible') {
             itemContainer.style.overflow = 'visible';
        }

        if (itemContainer.querySelector('.nb-batch-checkbox')) return;
        
        itemContainer.classList.add('nb-item-container');
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'nb-batch-checkbox';
        
        let titleEl = labelContainer.querySelector('.artifact-title, .title, .mat-title-small');
        let titleText = titleEl ? titleEl.textContent.trim().replace(/"/g, '') : `item-${index}`;
        
        let logicalId = `${titleText}##${index}`; 
        
        checkbox.dataset.nbId = logicalId;
        checkbox.dataset.nbIndex = index;

        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                STATE.selectedIds.add(logicalId);
                itemContainer.style.outline = '2px solid #1a73e8';
                itemContainer.style.backgroundColor = 'rgba(26, 115, 232, 0.05)';
            } else {
                STATE.selectedIds.delete(logicalId);
                itemContainer.style.outline = 'none';
                itemContainer.style.backgroundColor = '';
            }
            updateActionBar();
        });
        
        checkbox.addEventListener('click', (e) => e.stopPropagation());

        itemContainer.insertBefore(checkbox, itemContainer.firstChild);
    });
    
    updateActionBar();
  }

  // --- Delete Logic ---

  async function deleteSelectedItems() {
    const ids = Array.from(STATE.selectedIds);
    if (!ids.length) return;

    if (!confirm(`Delete ${ids.length} items?`)) return;

    const btn = document.getElementById('nb-batch-delete-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="nb-spinner"></span> Deleting...';
    btn.disabled = true;

    // Sort by index DESCENDING to avoid shift issues
    const idsWithIndex = ids.map(id => {
        const parts = id.split('##');
        const index = parseInt(parts[parts.length - 1], 10);
        return { id, index };
    });

    idsWithIndex.sort((a, b) => b.index - a.index);
    const sortedIds = idsWithIndex.map(x => x.id);

    for (const id of sortedIds) {
      const checkbox = document.querySelector(`.nb-batch-checkbox[data-nb-id="${CSS.escape(id)}"]`);
      
      if (!checkbox) {
          console.log(`[NB] Checkbox for ${id} not found (already deleted?).`);
          STATE.selectedIds.delete(id);
          continue;
      }
      
      const itemContainer = checkbox.parentElement;
      
      try {
        await deleteSingleItem(itemContainer, id);
        
        STATE.selectedIds.delete(id);
        if (itemContainer) {
            itemContainer.style.display = 'none'; 
        }
        
      } catch (err) {
        console.error(`Failed to delete ${id}:`, err);
        if (itemContainer) {
            itemContainer.style.outline = '2px solid red';
            itemContainer.style.backgroundColor = '#ffebee';
        }
      }
      
      await new Promise(r => setTimeout(r, 600)); 
    }

    btn.innerHTML = originalText;
    btn.disabled = false;
    updateActionBar();
  }

  async function deleteSingleItem(itemElement, id) {
    if (!itemElement.isConnected) {
        console.warn(`[NB] Item ${id} is already detached.`);
        return; 
    }

    // 1. Find "More Options" button
    const findMoreBtn = (root) => {
        const icons = Array.from(root.querySelectorAll('mat-icon'));
        const moreIcon = icons.find(i => i.textContent.trim() === 'more_vert');
        
        if (moreIcon) {
            return moreIcon.closest('button') || moreIcon;
        }
        return root.querySelector('button[aria-label*="More options"], button[aria-label*="menu"]');
    };

    let moreBtn = findMoreBtn(itemElement);
    if (!moreBtn && itemElement.parentElement) {
        moreBtn = findMoreBtn(itemElement.parentElement);
    }
    
    if (!moreBtn) {
        throw new Error(`Could not find 'More Options' button for ${id}`);
    }

    moreBtn.scrollIntoView({ block: 'center', behavior: 'instant' });
    moreBtn.click();

    // 2. Wait for Menu
    await wait(300); 

    // 3. Find "Delete" Option in Menu
    const getDeleteOption = () => {
        const menus = document.querySelectorAll('.mat-mdc-menu-content, .mat-menu-content, div[role="menu"]');
        
        for (const menu of menus) {
            if (menu.getBoundingClientRect().height < 5) continue;

            const items = menu.querySelectorAll('button, [role="menuitem"], mat-list-item');
            for (const option of items) {
                 if (option.textContent.trim().toLowerCase().includes('delete')) {
                     return option;
                 }
            }
        }
        return null;
    };

    let deleteOption = getDeleteOption();
    let attempts = 0;
    while (!deleteOption && attempts < 5) {
        await wait(100);
        deleteOption = getDeleteOption();
        attempts++;
    }

    if (!deleteOption) {
        document.body.click(); 
        throw new Error("Could not find 'Delete' option in menu.");
    }

    deleteOption.click();

    // 4. Wait for Confirmation Dialog
    await wait(500);

    // 5. Confirm Deletion - ROBUST FINDER
    const getConfirmBtn = () => {
        // Look for any overlay pane or dialog container
        const potentialDialogs = document.querySelectorAll('.mat-mdc-dialog-container, .mat-dialog-container, .cdk-overlay-pane, [role="dialog"]');
        
        if (!potentialDialogs.length) {
            console.log("[NB] No dialog containers found.");
            return null;
        }

        // Iterate backwards (newest dialog on top)
        for (let i = potentialDialogs.length - 1; i >= 0; i--) {
            const dialog = potentialDialogs[i];
            if (dialog.offsetWidth === 0 && dialog.offsetHeight === 0) continue;

            const buttons = dialog.querySelectorAll('button');
            for (const btn of buttons) {
                const text = btn.innerText.trim().toLowerCase();
                // Check specifically for "delete" call to action
                if (text === 'delete' || text === 'confirm') {
                    console.log(`[NB] Found confirm button: ${text}`);
                    return btn;
                }
            }
        }
        return null;
    };

    let confirmBtn = null;
    attempts = 0;
    // Retry finding the button for up to 1.6s
    while (!confirmBtn && attempts < 8) {
        confirmBtn = getConfirmBtn();
        if (confirmBtn) break;
        await wait(200);
        attempts++;
    }

    if (!confirmBtn) {
        console.warn("[NB] No confirmation button found. Trying fallback...");
        // Fallback: Try generic warn button usually used for destruct actions
        const fallback = document.querySelector('button.mat-warn, button[color="warn"]');
        if (fallback) {
             console.log("[NB] Fallback click on warning button.");
             fallback.click();
        } else {
             throw new Error("Could not find Delete confirmation button.");
        }
    } else {
        confirmBtn.click();
        await wait(1000); 
    }
  }

  function wait(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
  }

  // --- Observer ---
  let timeout;
  const observer = new MutationObserver((mutations) => {
      clearTimeout(timeout);
      timeout = setTimeout(injectCheckboxes, 700); 
  });

  observer.observe(document.body, {childList: true, subtree: true});

  setTimeout(() => {
      createActionBar();
      injectCheckboxes();
  }, 1500);

})();
