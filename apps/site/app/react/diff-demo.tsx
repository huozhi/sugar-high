'use client'

import { useState } from 'react'
import { Diff } from '@sugar-high/react'
import { ThemedCode, useReactTheme } from '../components/react-themes'
import { Switch } from './switch'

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

type DiffSource = 'versions' | 'patch'

const usage: Record<DiffSource, string> = {
  versions: '<Diff lang="typescript" before={oldSource} after={newSource} />',
  patch: '<Diff lang="typescript" patch={gitDiffOutput} />',
}

export function DiffDemo() {
  const { palette } = useReactTheme()
  const [source, setSource] = useState<DiffSource>('versions')

  return (
    <div className="product-card">
      <div className="product-card__bar">
        <Switch<DiffSource> label="Diff source" options={['versions', 'patch']} value={source} onChange={setSource} />
      </div>
      <Diff
        {...(source === 'patch' ? { patch } : { before, after })}
        lang="typescript"
        padding="8px"
        theme={palette}
      />
      <ThemedCode className="react-diff-usage" lang="typescript">{usage[source]}</ThemedCode>
    </div>
  )
}
