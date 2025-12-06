const axios = require('axios');
const assert = require('assert');

const API_URL = 'http://localhost:3000/api';

async function runTests() {
  console.log('🚀 Starting Integration Tests...\n');

  let noteId;

  try {
    // 1. Test Create Note
    console.log('1. Testing Create Note...');
    const createRes = await axios.post(`${API_URL}/notes`, {
      title: 'Test Note',
      content: 'Content for integration test'
    });
    assert.strictEqual(createRes.status, 200);
    assert.ok(createRes.data.success);
    noteId = createRes.data.data.id;
    console.log(`   ✅ Created note ID: ${noteId}`);

    // 2. Test Get Active Notes
    console.log('2. Testing Get Active Notes...');
    const getRes = await axios.get(`${API_URL}/notes`);
    const noteFound = getRes.data.data.find(n => n.id === noteId);
    assert.ok(noteFound, 'Note should be in active list');
    assert.strictEqual(noteFound.is_deleted, 0);
    console.log('   ✅ Note found in active list');

    // 3. Test Soft Delete
    console.log('3. Testing Soft Delete...');
    const deleteRes = await axios.delete(`${API_URL}/notes/${noteId}`);
    assert.strictEqual(deleteRes.status, 200);
    
    // Verify it's gone from active list
    const getActiveAfterDelete = await axios.get(`${API_URL}/notes`);
    const noteInActive = getActiveAfterDelete.data.data.find(n => n.id === noteId);
    assert.strictEqual(noteInActive, undefined, 'Note should NOT be in active list');
    console.log('   ✅ Note removed from active list');

    // 4. Test Get Deleted Notes
    console.log('4. Testing Get Deleted Notes (Trash)...');
    const getDeletedRes = await axios.get(`${API_URL}/notes/deleted`);
    const noteInTrash = getDeletedRes.data.data.find(n => n.id === noteId);
    assert.ok(noteInTrash, 'Note should be in deleted list');
    assert.strictEqual(noteInTrash.is_deleted, 1);
    assert.ok(noteInTrash.deleted_at, 'deleted_at should be set');
    console.log('   ✅ Note found in trash with correct status');

    // 5. Test Restore
    console.log('5. Testing Restore Note...');
    const restoreRes = await axios.post(`${API_URL}/notes/${noteId}/restore`);
    assert.strictEqual(restoreRes.status, 200);

    // Verify it's back in active list
    const getActiveAfterRestore = await axios.get(`${API_URL}/notes`);
    const noteRestored = getActiveAfterRestore.data.data.find(n => n.id === noteId);
    assert.ok(noteRestored, 'Note should be back in active list');
    console.log('   ✅ Note restored successfully');

    // 6. Test Permanent Delete
    console.log('6. Testing Permanent Delete...');
    // Delete first to put it in trash (optional, depending on logic, but usually good practice)
    await axios.delete(`${API_URL}/notes/${noteId}`);
    
    // Hard delete
    const permDeleteRes = await axios.delete(`${API_URL}/notes/${noteId}/permanent`);
    assert.strictEqual(permDeleteRes.status, 200);

    // Verify it's gone completely
    const getActiveFinal = await axios.get(`${API_URL}/notes`);
    const getDeletedFinal = await axios.get(`${API_URL}/notes/deleted`);
    
    const existsActive = getActiveFinal.data.data.find(n => n.id === noteId);
    const existsDeleted = getDeletedFinal.data.data.find(n => n.id === noteId);
    
    assert.strictEqual(existsActive, undefined);
    assert.strictEqual(existsDeleted, undefined);
    console.log('   ✅ Note permanently deleted from database');

    console.log('\n🎉 All tests passed successfully!');

  } catch (error) {
    console.error('\n❌ Test Failed:', error);
    if (error.response) {
        console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

runTests();
