

# CSS Locator Strategies in Test Automation

This document outlines various CSS selectors used in automation testing along with best practices and examples.

## CSS Selectors Table

| Selector            | Meaning                   | Example                              |
| -------------------|---------------------------|--------------------------------------|
| `#id`              | Element with ID           | `#login-button`                      |
| `.class`           | Element with class        | `.btn-primary`                       |
| `element`          | All elements of that type | `input`, `button`                    |
| `element[attr]`    | Attribute present         | `input[required]`                    |
| `element[attr="x"]` | Attribute equals value    | `input[type="text"]`                |
| `parent > child`   | Direct child              | `form > input`                       |
| `parent child`     | Any nested descendant     | `div form input`                     |

## Using the `id` Attribute

### What is `id`?

The `id` attribute uniquely identifies an element in the DOM. It must be unique within a page.

**Example:**

```html
<input type="text" id="username" />
```

**CSS Selector:** `#username`

**XPath Selector:** `//*[@id='username']`

### Issues with `id` in Automation

1. **Dynamic IDs**: These change on every reload or session, making them unreliable.
2. **Duplicate IDs**: Although invalid HTML, these may appear in real applications and can break your script.

### Strategies for Handling Dynamic IDs


 ### Prefix/Suffix Matching (css/xpath)

 ### If the dynamic id starts with a known string: `<input id="username_dy123">`

```css
[id^="username_"]
```
```xpath
//*[starts-with(@id, 'username_')]
```

 ### If the dynamic id ends with a known string: `<div id="username101_field>`

```css
[id$="_field"] 
```
```xpath
//*[ends-with(@id, '_field')]
```

 ### If the substring matches: `<button id="username101_field_options>`

```css
[id*="field_options"] 
```
```xpath
//*[contains(@id, 'field_options')]
```

### Use Stable Attributes

1. Prefer:

```css
button[data-testid='submit']
```

2. or

```xpath
//button[@data-testid='submit']
```

 3. Combine Attributes for Stability

```xpath
//input[@type='text' and contains(@id, 'username')]
```

 4. Use Relative XPath with Nearby Elements

```xpath
//label[text()='Username']/following-sibling::input
```

## Using the `class` Attribute

### What is `class`?

The `class` attribute is used to apply styles nd behavior. Multiple elements can share the same classname

**Example:**

```html
<button class="btn btn-primary">Sign In</button>
```
**CSS Selector:** `.btn.btn-primary`

## Write `custom css` for best results

```html
<p class="text-center text-sm mt-4">Don't have an account? 
    <button class="text-blue-600 hover:underline">Sign up here</button>
</p>
```
**CSS Selector:** `"p > button"` - parent > child

**CSS Selector:** `"button=Sign up here"` - element=text value

```html 
<input name="password" data-testid="input-password" type="password" placeholder="Password (min 6 characters)" class="w-full border rounded p-2" required="" value="">
```
**CSS Selector:** `"input[data-testid='input-password']"` - element with data-testid attibute 

**CSS Selector:** `"[name='password']"` - Name 

**CSS Selector:** `"input[name='password']"` - element with name attibute and value

**CSS Selector:** `"input[type='password']"` - element with type attibute and value



## Best Practices

- Avoid relying on dynamic IDs for automation.
- Use custom `data-testid` or `data-qa` attributes if possible.
- Use `id` only when it's stable and unique.
- User custom css selector 


