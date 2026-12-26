## Debounce a function

Wait until the calls **stop**, then run once:

```ts
/**
 * Delay `fn` until `ms` have passed
 * since the last call.
 */
export function debounce<T extends unknown[]>(
  fn: (...args: T) => void,
  ms = 200,
) {
  let timer: ReturnType<typeof setTimeout>
  return (...args: T) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}
```

The same idea in Python:

```python
class Debounce:
    def __init__(self, fn, seconds=0.2):
        self.fn, self.seconds = fn, seconds
        self.timer = None  # nothing scheduled yet
```

- Use it for **search boxes** and `resize` events.
- Call `clearTimeout` when the page closes.
