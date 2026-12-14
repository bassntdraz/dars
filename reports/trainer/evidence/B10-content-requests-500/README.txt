Backend defect found 2026-11-15.
Page: /ar/trainer/content-management-requests (trainer, disposable trainer A) shows only the text:
  syntax error, unexpected token "=>", expecting ")"
Failing request: GET /api/course/actions?pagination=on&limit_per_page=100  ->  HTTP 500
Response: exception ParseError, file Resources/Api/Course/CourseActionResource.php, line 22.
It appears once at least one course request (hide, republish or modification) exists; with an empty list the page loaded normally.
