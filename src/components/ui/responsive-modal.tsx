"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

export interface ResponsiveModalProps {
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title?: React.ReactNode
  description?: React.ReactNode
  trigger?: React.ReactNode
  className?: string
  desktopClassName?: string
  mobileClassName?: string
  showCloseButton?: boolean
}

export function ResponsiveModal({
  children,
  open,
  onOpenChange,
  title,
  description,
  trigger,
  className,
  desktopClassName,
  mobileClassName,
  showCloseButton = true,
}: ResponsiveModalProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {trigger && <DialogTrigger>{trigger}</DialogTrigger>}
        <DialogContent
          showCloseButton={showCloseButton}
          className={cn("sm:max-w-[425px]", desktopClassName, className)}
        >
          {(title || description) && (
            <DialogHeader>
              {title && <DialogTitle>{title}</DialogTitle>}
              {description && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
          )}
          {children}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer showSwipeHandle onOpenChangeComplete={() => console.log('closed animated')} open={open} onOpenChange={onOpenChange}>
      {trigger && <DrawerTrigger>{trigger}</DrawerTrigger>}
      <DrawerContent className={cn(mobileClassName, className)}>
        {(title || description) && (
          <DrawerHeader className="text-left">
            {title && <DrawerTitle>{title}</DrawerTitle>}
            {description && <DrawerDescription>{description}</DrawerDescription>}
          </DrawerHeader>
        )}
        {children}
      </DrawerContent>
    </Drawer>
  )
}

export default ResponsiveModal


