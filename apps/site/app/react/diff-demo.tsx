'use client'

import { useState } from 'react'
import { Diff } from '@sugar-high/react'
import { ThemedCode, useReactTheme } from '../components/react-themes'
import { DemoCard, Setting } from './demo-card'

const before = `import { price } from './price'

export function total(cart: Cart) {
  return cart.items.length * 10
}`

const after = `import { price } from './price'

export function total(cart: Cart) {
  return cart.items
    .map(item => price(item) * item.count)
    .reduce((sum, value) => sum + value, 0)
}`

const patch = `--- a/checkout.tsx
+++ b/checkout.tsx
@@ -8,2 +8,2 @@
   const { user } = useSession()
-  const amount = cart.items.length * 10
+  const amount = total(cart)
@@ -24,3 +24,3 @@
   return (
-    <Button>Pay</Button>
+    <Button>Pay {amount}</Button>
   )`

export function DiffDemo() {
  const { palette } = useReactTheme()
  const [fromPatch, setFromPatch] = useState(false)

  return (
    <DemoCard
      title={fromPatch ? 'checkout.tsx' : 'total.ts'}
      className="react-diff-demo"
      settings={<Setting label="from a patch" checked={fromPatch} onChange={setFromPatch} />}
    >
      <Diff
        {...(fromPatch ? { patch } : { before, after })}
        lang="typescript"
        padding="8px"
        theme={palette}
      />
      <ThemedCode className="react-usage" lang="typescript">
        {fromPatch
          ? '<Diff lang="typescript" patch={gitDiffOutput} />'
          : '<Diff lang="typescript" before={oldSource} after={newSource} />'}
      </ThemedCode>
    </DemoCard>
  )
}
