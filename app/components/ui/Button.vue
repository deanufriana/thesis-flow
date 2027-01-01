<script setup lang="ts">
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '~/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'border border-input bg-card shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
        'icon-sm': 'h-7 w-7 rounded-md',
      },
      align: {
        center: '',
        start: 'justify-start',
      },
      block: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      align: 'center',
      block: false,
    },
  },
)

type ButtonVariants = VariantProps<typeof buttonVariants>

const {
  variant = 'default',
  size = 'default',
  align = 'center',
  block = false,
  type = 'button',
  class: className = '',
  disabled = false,
  to,
  href,
  target,
  rel,
  ariaLabel,
} = defineProps<{
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  align?: ButtonVariants['align']
  block?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
  disabled?: boolean
  to?: string
  href?: string
  target?: string
  rel?: string
  ariaLabel?: string
}>()

const classes = computed(() => cn(buttonVariants({ variant, size, align, block }), className))
const computedRel = computed(() => rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined))
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :target="target"
    :rel="computedRel"
    :aria-label="ariaLabel"
    :class="classes"
  >
    <slot />
  </NuxtLink>
  <a
    v-else-if="href"
    :href="href"
    :target="target"
    :rel="computedRel"
    :aria-label="ariaLabel"
    :class="classes"
  >
    <slot />
  </a>
  <button
    v-else
    :type="type"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :class="classes"
  >
    <slot />
  </button>
</template>
