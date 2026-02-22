# Using `expect` in WebdriverIO (WDIO) Automation Tests

The `expect` assertion library is a crucial tool in automation testing with WebdriverIO. 
It provides readable, flexible, and powerful assertions to validate that your application behaves as expected.


  Official Link for the WebdriverIO Expect - https://webdriver.io/docs/api/expect-webdriverio


## Why `expect`?

- Human-readable assertions
- Built-in wait functionality
- Helps catch issues early in your test

---

## Basic Usage

```javascript
await expect(actual).toBe(expected); //Boolean
await expect(actual).toEqual(expected); //Boolean
await expect(element).toBeDisplayed(); //Boolean
await expect(element).toExists(); //Boolean

//If True, then tests will Pass otherwise Fail
```

## Assertion Types

### 1. Element Matcher

```javascript
await expect($('#username')).toExist();
await expect($('#username')).toBeDisplayed();
```

### 2. Text Assertions

```javascript
await expect($('#message')).toHaveText('Welcome');
await expect($('#price')).toHaveTextContaining('$');
```

### 3. Attribute and Value Assertions

```javascript
await expect($('#username')).toHaveAttribute('type', 'text');
await expect($('#username')).toHaveValue('admin');
```

### 4. URL and Title Assertions

```javascript
await expect(browser).toHaveUrl(expect.stringContaining('/auth'));
await expect(browser).toHaveTitle('E-Commerce Demo');
```

### 5. Count and State

```javascript
await expect($$('input')).toBeElementsArrayOfSize(3);
await expect($('#submit')).toBeClickable();
await expect($('#loading')).not.toBeDisplayed();
```

---

## Advanced Example

```javascript
it('should login and show the dashboard', async () => {
  await browser.url('/login');
  await $('#username').setValue('admin');
  await $('#password').setValue('password');
  await $('#loginBtn').click();

  await expect(browser).toHaveUrlContaining('/dashboard');
  await expect($('#welcome')).toHaveTextContaining('Welcome');
});
```

---

## Best Practices

- Use `await` before every `expect`
- Avoid hard waits (`browser.pause`)
- Prefer semantic locators for better readability
- Combine with Page Object Model for maintainability

---

`expect` helps ensure that each step of your automation script is validated, giving confidence in the correctness of the flow and UI behavior.


## More Assertion Examples

### `.toBeDisplayed()`
```js
expect($('#logo')).toBeDisplayed();  // checks if element is visible
expect($('#hidden')).not.toBeDisplayed();  // element should not be visible
```

### `.toBeEnabled()`
```js
expect($('#submit-button')).toBeEnabled();  // button is clickable
expect($('#disabled-button')).not.toBeEnabled();  // button is disabled
```

### `.toBeExisting()`
```js
expect($('#dynamic-element')).toBeExisting();  // confirms existence in DOM
expect($('#non-existent')).not.toBeExisting();  // should not exist
```

### `.toHaveText()`
```js
expect($('#heading')).toHaveText('Welcome');
expect($('#heading')).not.toHaveText('Error');
```

### `.toHaveValue()`
```js
expect($('#email')).toHaveValue('user@example.com');
expect($('#email')).not.toHaveValue('');
```

### `.toHaveAttribute()`
```js
expect($('#image')).toHaveAttribute('src', '/images/logo.png');
expect($('#link')).toHaveAttribute('target');  // checks if attribute exists
```

### `.toHaveClass()`
```js
expect($('#alert')).toHaveClass('alert-success');
expect($('#alert')).not.toHaveClass('alert-danger');
```

### `.toBeClickable()`
```js
expect($('#checkout-button')).toBeClickable();
expect($('#disabled-button')).not.toBeClickable();
```

### `.toHaveUrlContaining()`
```js
expect(browser).toHaveUrlContaining('dashboard');
expect(browser).not.toHaveUrlContaining('login');
```

### `.toHaveTitle()`
```js
expect(browser).toHaveTitle('E-Commerce Dashboard');
```
