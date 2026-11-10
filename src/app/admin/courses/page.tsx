import Link from "next/link";
import { CourseOrder } from "@/components/admin/CourseOrder";
import { NewCourseButton } from "@/components/admin/NewCourseButton";
import { listCoursesForAdmin, validateCourseReferences } from "@/lib/admin/course-writes";
import { getContentList } from "@/lib/content-repository";

export default async function CoursesPage() {
  const [courses, learn] = await Promise.all([listCoursesForAdmin(), getContentList("learn")]);
  const available = new Set(learn.map((record) => record.slug));

  return (
    <>
      <div className="ds-admin-head">
        <div>
          <h1 className="ds-admin-h1">Courses</h1>
          <span className="ds-admin-sub" style={{ maxWidth: "62ch" }}>
            A lesson points at a piece in the <strong>learn</strong> section by slug. Write the
            lesson body under Content, then attach it here.
          </span>
        </div>
        <NewCourseButton />
      </div>

      <div className="ds-admin-card">
        {courses.length === 0 ? (
          <div className="ds-admin-empty">
            <b>No courses yet</b>
            <span>Create one to start arranging lessons.</span>
          </div>
        ) : (
          <div className="ds-admin-scroll">
            <table className="ds-admin-table is-cards">
              <thead>
                <tr>
                  <th scope="col">Course</th>
                  <th scope="col">Status</th>
                  <th scope="col">Lessons</th>
                  <th scope="col">Problems</th>
                  <th scope="col">Edited</th>
                  <th scope="col">Order</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course, index) => {
                  const problems = validateCourseReferences(course.topics, available);
                  return (
                    <tr key={course.slug}>
                      <td>
                        <Link href={`/admin/courses/${course.slug}`} className="ttl">
                          {course.title}
                          <span className="ds-admin-mono">/learn/{course.slug}</span>
                        </Link>
                      </td>
                      <td>
                        <span className={`ds-badge ds-badge-${course.status}`}>{course.status}</span>
                      </td>
                      <td className="num" data-label="Lessons">
                        {course.lessonCount} in {course.topics.length} topic
                        {course.topics.length === 1 ? "" : "s"}
                      </td>
                      <td className="num" data-label="Problems">
                        {problems.length === 0 ? (
                          "—"
                        ) : (
                          <span style={{ color: "var(--a-bad, var(--bad))" }}>{problems.length}</span>
                        )}
                      </td>
                      <td className="num" data-label="Edited">
                        {course.updatedAt ? course.updatedAt.slice(0, 10) : "—"}
                      </td>
                      <td className="acts-cell">
                        <CourseOrder slugs={courses.map((c) => c.slug)} index={index} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
