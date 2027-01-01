import { render } from 'preact';
import { allLevels } from '@/content';
import { LessonScreen } from '@/learn';
// Placeholder entry. The shell lane replaces this with the real app.
// Dev route for every lane: ?level=<id> must open that level directly, in every build.
render(<LessonScreen level={allLevels[0] as any} onDone={console.log} onExit={() => {}} />, document.getElementById('app')!);
