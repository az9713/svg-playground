import { initDemo } from '../../shared/demo-contract.js';

// Initialize shell communication
initDemo({
  onSkinChange(skin, variables) {
    // Handle skin changes if needed
  },
  onCodeUpdate(code) {
    // Handle live code edits from shell
  }
});

// Demo logic here
