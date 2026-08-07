<?php
namespace OCA\PhotoUpload\AppInfo;

use OCA\Files\Event\LoadAdditionalScriptsEvent;
use OCA\Files_Sharing\Event\BeforeTemplateRenderedEvent as ShareBeforeTemplateRenderedEvent;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\EventDispatcher\IEventDispatcher;
use OCP\Util;

class Application extends App implements IBootstrap {
    public const APP_ID = 'photoupload';

    public function __construct() {
        parent::__construct(self::APP_ID);
    }

    public function register(IRegistrationContext $context): void {}

    public function boot(IBootContext $context): void {
        $context->injectFn(function (IEventDispatcher $dispatcher): void {
            // Logged-in Files app: the canonical hook for injecting extra scripts.
            $dispatcher->addListener(LoadAdditionalScriptsEvent::class, function (): void {
                Util::addScript(self::APP_ID, 'photoupload-main');
            });

            // Public share pages: the content page dispatches this event explicitly
            // so external apps can register their scripts. A plain Util::addScript()
            // in boot() does NOT reach this page, which is why the menu entry was
            // missing on public shares.
            $dispatcher->addListener(
                ShareBeforeTemplateRenderedEvent::class,
                function (ShareBeforeTemplateRenderedEvent $event): void {
                    // Skip the password/authentication page of a protected share.
                    if ($event->getScope() === ShareBeforeTemplateRenderedEvent::SCOPE_PUBLIC_SHARE_AUTH) {
                        return;
                    }
                    Util::addScript(self::APP_ID, 'photoupload-main');
                }
            );
        });
    }
}
