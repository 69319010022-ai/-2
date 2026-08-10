// ============================================================
// ไฟล์หลัก: รวมทุกฟีเจอร์ (students.js, uniform.js, attendance.js)
// เข้าด้วยกัน + จัดการเปลี่ยนหน้า (view)
// ============================================================
const { createApp, ref, onMounted } = Vue;

createApp({
  setup() {
    const view = ref('home'); // 'home' | 'students' | 'uniform' | 'attendance'

    const studentsFeature = useStudents();
    const uniformFeature = useUniformChecks();
    const attendanceFeature = useAttendance(uniformFeature.uniformRecords, uniformFeature.fetchUniform);

    function openStudents() {
      view.value = 'students';
      studentsFeature.fetchStudents();
    }

    function openUniform() {
      view.value = 'uniform';
      studentsFeature.fetchStudents();
      uniformFeature.fetchUniform();
    }

    function openAttendance() {
      view.value = 'attendance';
      studentsFeature.fetchStudents();
      attendanceFeature.fetchAttendance();
      uniformFeature.fetchUniform();
    }

    // โหลดรายชื่อนักเรียนทันทีที่เปิดหน้าเว็บ (ใช้กับ dropdown ในทุกหน้า)
    onMounted(studentsFeature.fetchStudents);

    // ต้อง return ทุกตัวแปร/ฟังก์ชันที่ index.html เรียกใช้ผ่าน {{ }} หรือ v-model/@click
    return {
      view,
      openStudents, openUniform, openAttendance,
      ...studentsFeature,
      ...uniformFeature,
      ...attendanceFeature,
    };
  },
}).mount('#app');