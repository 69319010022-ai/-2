// ============================================================
// ฟีเจอร์: จัดการข้อมูลนักเรียน
// Endpoint: GET / POST / PUT / DELETE  /api/students
// ============================================================
function useStudents() {
  const { ref, reactive, computed } = Vue;

  const students = ref([]); // รายชื่อนักเรียนทั้งหมด (ใช้ในหน้าอื่นด้วย เช่น dropdown เลือกนักเรียน)
  const studentError = ref('');

  const emptyStudentForm = () => ({ _id: null, studentId: '', name: '', class: '' });
  const studentForm = reactive(emptyStudentForm());
  const isEditingStudent = computed(() => !!studentForm._id);

  async function fetchStudents() {
    try {
      students.value = await apiRequest('/students');
    } catch (err) {
      studentError.value = err.message;
    }
  }

  async function submitStudent() {
    studentError.value = '';
    try {
      if (isEditingStudent.value) {
        // มี _id อยู่แล้ว แปลว่ากำลังแก้ไขของเดิม -> PUT
        await apiRequest(`/students/${studentForm._id}`, {
          method: 'PUT',
          body: JSON.stringify({ name: studentForm.name, class: studentForm.class }),
        });
      } else {
        // ยังไม่มี _id แปลว่าเพิ่มใหม่ -> POST
        await apiRequest('/students', {
          method: 'POST',
          body: JSON.stringify(studentForm),
        });
      }
      resetStudentForm();
      await fetchStudents(); // โหลดรายการใหม่ให้ตารางอัปเดต
    } catch (err) {
      studentError.value = err.message;
    }
  }

  function editStudent(s) {
    Object.assign(studentForm, { _id: s._id, studentId: s.studentId, name: s.name, class: s.class });
  }

  function resetStudentForm() {
    Object.assign(studentForm, emptyStudentForm());
  }

  async function removeStudent(s) {
    if (!confirm(`ลบนักเรียน "${s.name}" ใช่หรือไม่?`)) return;
    try {
      await apiRequest(`/students/${s._id}`, { method: 'DELETE' });
      await fetchStudents();
    } catch (err) {
      studentError.value = err.message;
    }
  }

  return {
    students, studentError, studentForm, isEditingStudent,
    fetchStudents, submitStudent, editStudent, resetStudentForm, removeStudent,
  };
}