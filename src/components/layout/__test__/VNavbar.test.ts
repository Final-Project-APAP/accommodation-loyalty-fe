import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import VNavbar from '../VNavbar.vue'

// Create a real router for testing
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/profiles', component: { template: '<div>Profiles</div>' } }
  ]
})

describe('VNavbar', () => {
  it('should render navbar with correct structure', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    expect(wrapper.find('header').exists()).toBe(true)
  })

  it('should have correct header structure and classes', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    const header = wrapper.find('header')
    expect(header.exists()).toBe(true)
    expect(header.classes()).toContain('fixed')
    expect(header.classes()).toContain('flex')
  })

  it('should display SIDating brand link', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    const routerLinks = wrapper.findAllComponents({ name: 'RouterLink' })
    expect(routerLinks.length).toBeGreaterThan(0)

    // Find the brand link (usually the first one or find by text content)
    const brandLink = routerLinks.find(link => link.text().includes('SIDating'))
    expect(brandLink).toBeDefined()
    
    if (brandLink) {
      expect(brandLink.props('to')).toBe('/')
      expect(brandLink.text()).toContain('SIDating')
    }
  })

  it('should display Profile navigation link', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    const routerLinks = wrapper.findAllComponents({ name: 'RouterLink' })
    
    // Find the profile link
    const profileLink = routerLinks.find(link => link.props('to') === '/profiles')
    expect(profileLink).toBeDefined()
    
    if (profileLink) {
      expect(profileLink.text()).toContain('Profile')
    }
  })

  it('should apply active classes when on profiles page', async () => {
    // Navigate to profiles page and wait
    await router.push('/profiles')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    // Wait for component to fully render and react to route change
    await wrapper.vm.$nextTick()

    // Find all links and debug their classes
    const routerLinks = wrapper.findAllComponents({ name: 'RouterLink' })
    const profileLink = routerLinks.find(link => link.props('to') === '/profiles')
    
    expect(profileLink).toBeDefined()
    
    if (profileLink) {
      console.log('Profile link classes on /profiles:', profileLink.classes())
      console.log('Current route path:', router.currentRoute.value.path)
      
      // The class should be applied via the :class binding in the template
      // Check if the component has the right conditional class
      expect(profileLink.classes()).toContain('text-pink-600')
    }
  })

  it('should apply correct classes on different page', async () => {
    await router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    await wrapper.vm.$nextTick()

    const routerLinks = wrapper.findAllComponents({ name: 'RouterLink' })
    const profileLink = routerLinks.find(link => link.props('to') === '/profiles')
    
    expect(profileLink).toBeDefined()
    
    if (profileLink) {
      console.log('Profile link classes on /:', profileLink.classes())
      console.log('Current route path:', router.currentRoute.value.path)
      
      // When not on /profiles, should have default classes
      expect(profileLink.classes()).toContain('text-black')
    }
  })

  // Alternative test that checks the actual rendered element instead of RouterLink component
  it('should apply active styling to profile link element when on profiles page', async () => {
    await router.push('/profiles')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    await wrapper.vm.$nextTick()

    // Find the actual <a> element that contains "Profile"
    const profileLinkElement = wrapper.find('a[href="/profiles"]')
    if (profileLinkElement.exists()) {
      expect(profileLinkElement.classes()).toContain('text-pink-600')
    } else {
      // If href is not rendered as expected, find by text content
      const links = wrapper.findAll('a')
      const profileLink = links.find(link => link.text().includes('Profile'))
      expect(profileLink?.classes()).toContain('text-pink-600')
    }
  })

  it('should have navigation structure', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    const nav = wrapper.find('nav')
    expect(nav.exists()).toBe(true)
    expect(nav.classes()).toContain('flex')

    // Check that navigation contains links
    const navLinks = nav.findAllComponents({ name: 'RouterLink' })
    expect(navLinks.length).toBeGreaterThan(0)
  })

  it('should have all RouterLinks', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    const routerLinks = wrapper.findAllComponents({ name: 'RouterLink' })
    expect(routerLinks.length).toBeGreaterThan(0)

    const linkTargets = routerLinks.map(link => link.props('to'))
    expect(linkTargets).toContain('/')
    expect(linkTargets).toContain('/profiles')
  })

  it('should be accessible and semantic', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(VNavbar, {
      global: {
        plugins: [router]
      }
    })

    // Should use semantic HTML elements
    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.find('nav').exists()).toBe(true)

    const links = wrapper.findAllComponents({ name: 'RouterLink' })
    links.forEach(link => {
      expect(link.text()).toBeTruthy() // All links should have text
    })
  })
})