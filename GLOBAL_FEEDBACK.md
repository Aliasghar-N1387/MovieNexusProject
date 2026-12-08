# CINEMORA Global Feedback

The global feedback system is provided by `FeedbackProvider` in `src/main.jsx`.

Inside any component rendered under the provider:

```jsx
import { useFeedback } from '../context/FeedbackContext.jsx';

const { toast, confirm } = useFeedback();

toast('Saved successfully.', 'success');
toast('Something went wrong.', 'error');

const accepted = await confirm({
  title: 'Sign out?',
  message: 'Are you sure you want to sign out?',
  confirmText: 'Sign out',
  cancelText: 'Stay',
  tone: 'danger',
});
```

Toast types: `success`, `error`, `warning`, `info`, `loading`.
`toast(message, type, { duration })` supports a custom duration in milliseconds.
`confirm(options)` resolves to `true` or `false`.

The Watchlist's Clear action now uses the global confirmation dialog and shows a success toast after clearing.
