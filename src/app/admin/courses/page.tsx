import Link from "next/link";
import { fmtDate } from "@/components/admin/format";
import { EmptyState, StatusBadge } from "@/components/admin/ui";
import { CourseOrder } from "@/components/admin/CourseOrder";
import { NewCourseButton } from "@/components/admin/NewCourseButton";
import { listCoursesForAdmin, validateCourseReferences } from "@/lib/admin/course-writes";
import { getContentList } from "@/lib/content-repository";

export default async function CoursesPage() {
  const [courses, learn] = await Promise.all([listCoursesForAdmin(), getContentList("learn")]);
  const available = new Set(learn.map((record) => record.slug));

  return (
    <>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">Courses</h1>
          <p className="adm-sub">
            A lesson points at a piece in the <strong>learn</strong> section by slug. Write the
            lesson body under Content, then attach it here. Order here is the order readers see.
          </p>
        </div>
        <div className="adm-actions">
          <NewCourseButton />
        </div>
      </div>

      <div className="adm-card">
        {courses.length === 0 ? (
          <EmptyState icon="course" title="No courses yet">
            A course is an ordered set of lessons. Use New course above, then attach the pieces
            you have written.
          </EmptyState>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th scope="col">Course</th>
                <th scope="col">Status</th>
                <th scope="col" className="is-num">
                  Lessons
                </th>
                <th scope="col" className="is-num">
                  Problems
                </th>
                <th scope="col" className="is-num">
                  Edited
                </th>
                <th scope="col" className="is-num">
                  Order
                </th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course, index) => {
                const problems = validateCourseReferences(course.topics, available);
                return (
                  <tr key={course.slug}>
                    <td className="is-title">
                      <Link href={`/admin/courses/${course.slug}`} className="adm-ttl">
                        <b>{course.title}</b>
                        <span className="adm-mono">/learn/{course.slug}</span>
                      </Link>
                    </td>
                    <td className="is-status">
                      <StatusBadge status={course.status} />
                    </td>
                    <td className="is-num adm-n" data-label="Lessons">
                      {course.lessonCount}
                      <span className="adm-hint"> in {course.topics.length} topic{course.topics.length === 1 ? "" : "s"}</span>
                    </td>
                    <td className="is-num adm-n" data-label="Problems">
                      {problems.length === 0 ? (
                        "—"
                      ) : (
                        <span className="adm-count is-bad">{problems.length}</span>
                      )}
                    </td>
                    <td className="is-num adm-date" data-label="Edited">
                      {fmtDate(course.updatedAt)}
                    </td>
                    <td className="is-num is-act">
                      <CourseOrder slugs={courses.map((c) => c.slug)} index={index} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
