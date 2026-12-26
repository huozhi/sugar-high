'use client'

import { useState } from 'react'
import { Diff } from '@sugar-high/react'
import { ThemedCode, useReactTheme } from '../components/react-themes'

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
@@ -8,3 +8,3 @@ export function Checkout({ cart }: Props) {
   const { user } = useSession()
-  const amount = cart.items.length * 10
+  const amount = total(cart)

@@ -24,4 +24,6 @@ export function Checkout({ cart }: Props) {
   return (
-    <Button>Pay</Button>
+    <Button disabled={!amount} onClick={() => pay(user, amount)}>
+      Pay {amount}
+    </Button>
   )
 }`

const usage = {
  versions: `import { Diff } from '@sugar-high/react'

<Diff lang="typescript" before={oldSource} after={newSource} />`,
  patch: `import { Diff } from '@sugar-high/react'

<Diff lang="typescript" patch={gitDiffOutput} />`,
}

export function DiffDemo() {
  const { palette } = useReactTheme()
  const [fromPatch, setFromPatch] = useState(false)
  const [lineNumbers, setLineNumbers] = useState(true)

  return (
    <div className="react-diff-demo">
      <div className="product-card">
        <div className="product-card__bar">
          <span className="product-card__title">{fromPatch ? 'checkout.tsx' : 'total.ts'}</span>
        </div>
        <Diff
          {...(fromPatch ? { patch } : { before, after })}
          lang="typescript"
          lineNumbers={lineNumbers}
          padding="8px"
          theme={palette}
        />
        <div className="react-demo__status">
          <div className="react-demo__settings">
            <label><input type="checkbox" checked={fromPatch} onChange={event => setFromPatch(event.target.checked)} />from a patch</label>
            <label><input type="checkbox" checked={lineNumbers} onChange={event => setLineNumbers(event.target.checked)} />line numbers</label>
          </div>
        </div>
      </div>
      <ThemedCode className="react-style-example" lang="typescript">
        {fromPatch ? usage.patch : usage.versions}
      </ThemedCode>
    </div>
  )
}
